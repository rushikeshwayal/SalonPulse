"""Organization-scoped branch and service-catalog use cases."""

from datetime import datetime
from fastapi import HTTPException
from sqlalchemy.orm import Session

from ...models import Branch, BranchServicePricing, Organization, OrganizationMembership, Service
from ..schemas.catalog import (
    BranchCreate, BranchUpdate, BranchServiceOverride, OrganizationCreate, ServiceCreate, ServiceUpdate,
)


def _organization_id(user: dict) -> int:
    organization_id = user.get("organization_id")
    if not organization_id:
        raise HTTPException(403, detail="An active organization context is required.")
    return int(organization_id)


def _branch(db: Session, user: dict, branch_id: int) -> Branch:
    branch = db.query(Branch).filter(
        Branch.id == branch_id,
        Branch.organization_id == _organization_id(user),
    ).first()
    if not branch:
        raise HTTPException(404, detail="Branch not found in this organization.")
    return branch


def list_branches(db: Session, user: dict) -> list[dict]:
    query = db.query(Branch).filter(Branch.organization_id == _organization_id(user))
    if user["role"] == "barber":
        query = query.filter(Branch.id == user.get("branch_id"))
    return [
        {"id": row.id, "organization_id": row.organization_id,
         "name": row.name, "location": row.location}
        for row in query.order_by(Branch.name, Branch.id).all()
    ]


def create_branch(db: Session, user: dict, payload: BranchCreate) -> dict:
    branch = Branch(
        organization_id=_organization_id(user),
        name=payload.name.strip(),
        location=payload.location.strip(),
    )
    db.add(branch)
    db.commit()
    db.refresh(branch)
    return {"id": branch.id, "organization_id": branch.organization_id,
            "name": branch.name, "location": branch.location}


def update_branch(db: Session, user: dict, branch_id: int, payload: BranchUpdate) -> dict:
    branch = _branch(db, user, branch_id)
    for field in ("name", "location"):
        value = getattr(payload, field)
        if value is not None:
            setattr(branch, field, value.strip())
    db.commit()
    db.refresh(branch)
    return {"id": branch.id, "organization_id": branch.organization_id,
            "name": branch.name, "location": branch.location}


def list_services(db: Session, user: dict, branch_id: int | None = None) -> list[dict]:
    organization_id = _organization_id(user)
    if user["role"] == "barber":
        branch_id = user.get("branch_id")
    if branch_id is not None:
        _branch(db, user, branch_id)
    query = db.query(Service, BranchServicePricing).outerjoin(
        BranchServicePricing,
        (BranchServicePricing.service_id == Service.id)
        & (BranchServicePricing.branch_id == branch_id),
    ).filter(
        Service.organization_id == organization_id,
        Service.is_active.is_(True),
    )
    rows = query.order_by(Service.sort_order, Service.name, Service.id).all()
    result = []
    for service, override in rows:
        available = override.is_available if override else True
        if not available:
            continue
        result.append({
            "id": service.id,
            "name": service.name,
            "description": service.description,
            "category": service.category,
            "default_price": float(service.default_price),
            "price": float(override.price_override if override and override.price_override is not None else service.default_price),
            "default_duration_minutes": service.default_duration_minutes,
            "duration_minutes": (
                override.duration_override_minutes
                if override and override.duration_override_minutes is not None
                else service.default_duration_minutes
            ),
            "is_available": available,
            "branch_id": branch_id,
        })
    return result


def create_service(db: Session, user: dict, payload: ServiceCreate) -> dict:
    service = Service(
        organization_id=_organization_id(user),
        name=payload.name.strip(),
        description=payload.description.strip(),
        category=payload.category.strip(),
        default_price=payload.default_price,
        default_duration_minutes=payload.default_duration_minutes,
        sort_order=payload.sort_order,
    )
    db.add(service)
    db.commit()
    db.refresh(service)
    return {"id": service.id, "name": service.name, "default_price": float(service.default_price),
            "default_duration_minutes": service.default_duration_minutes, "is_active": service.is_active}


def update_service(db: Session, user: dict, service_id: int, payload: ServiceUpdate) -> dict:
    service = db.query(Service).filter(
        Service.id == service_id,
        Service.organization_id == _organization_id(user),
    ).first()
    if not service:
        raise HTTPException(404, detail="Service not found in this organization.")
    for field in (
        "name", "description", "category", "default_price",
        "default_duration_minutes", "is_active", "sort_order",
    ):
        value = getattr(payload, field)
        if value is not None:
            setattr(service, field, value.strip() if isinstance(value, str) else value)
    service.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(service)
    return {"id": service.id, "name": service.name, "default_price": float(service.default_price),
            "default_duration_minutes": service.default_duration_minutes, "is_active": service.is_active}


def set_branch_service_override(
    db: Session, user: dict, branch_id: int, service_id: int, payload: BranchServiceOverride
) -> dict:
    branch = _branch(db, user, branch_id)
    service = db.query(Service).filter(
        Service.id == service_id,
        Service.organization_id == branch.organization_id,
    ).first()
    if not service:
        raise HTTPException(404, detail="Service not found in this organization.")
    override = db.query(BranchServicePricing).filter_by(
        branch_id=branch.id, service_id=service.id
    ).first()
    if not override:
        override = BranchServicePricing(branch_id=branch.id, service_id=service.id)
        db.add(override)
    override.price_override = payload.price
    override.duration_override_minutes = payload.duration_minutes
    override.is_available = payload.is_available
    override.updated_at = datetime.utcnow()
    db.commit()
    return {
        "branch_id": branch.id, "service_id": service.id,
        "price": float(override.price_override if override.price_override is not None else service.default_price),
        "duration_minutes": override.duration_override_minutes or service.default_duration_minutes,
        "is_available": override.is_available,
    }


def list_organizations(db: Session, user: dict) -> list[dict]:
    rows = db.query(Organization, OrganizationMembership).join(
        OrganizationMembership, OrganizationMembership.organization_id == Organization.id
    ).filter(
        OrganizationMembership.staff_user_id == user["id"],
        OrganizationMembership.is_active.is_(True),
    ).order_by(Organization.name, Organization.id).all()
    return [{
        "id": organization.id, "name": organization.name,
        "legal_name": organization.legal_name, "phone": organization.phone,
        "email": organization.email, "role": membership.role,
        "is_current": organization.id == user["organization_id"],
    } for organization, membership in rows]


def create_organization(db: Session, user: dict, payload: OrganizationCreate) -> dict:
    organization = Organization(
        name=payload.name.strip(), legal_name=payload.legal_name.strip(),
        phone=payload.phone.strip(), email=payload.email.strip(),
    )
    db.add(organization)
    db.flush()
    db.add(OrganizationMembership(
        organization_id=organization.id, staff_user_id=user["id"], role="owner",
        is_active=True,
    ))
    db.commit()
    db.refresh(organization)
    return {
        "id": organization.id, "name": organization.name,
        "legal_name": organization.legal_name, "phone": organization.phone,
        "email": organization.email, "role": "owner",
    }
