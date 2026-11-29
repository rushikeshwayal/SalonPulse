"""Organization-scoped branch, barber and service catalog projections."""

from __future__ import annotations

from sqlalchemy.orm import Session
from ..models import Barber, Branch
from ..services.catalog import list_branches, list_services


def branch_rows(db: Session, user: dict) -> list[dict]:
    return list_branches(db, user)


def barber_rows(db: Session, user: dict) -> list[dict]:
    query = db.query(Barber).join(Branch, Branch.id == Barber.branch_id).filter(
        Branch.organization_id == user["organization_id"]
    )
    if user["role"] == "barber":
        query = query.filter(Barber.id == user["barber_id"])
    return [
        {"id": barber.id, "name": barber.name, "branch_id": barber.branch_id}
        for barber in query.order_by(Barber.name, Barber.id).all()
    ]


def service_rows(db: Session, user: dict, branch_id: int | None = None) -> list[dict]:
    return list_services(db, user, branch_id)
