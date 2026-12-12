"""Owner organization, branch and service-catalog management routes."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ...common.projections.catalog import barber_rows, branch_rows
from ...common.services.catalog import (
    create_branch,
    create_organization,
    create_service,
    list_organizations,
    list_services,
    set_branch_service_override,
    update_branch,
    update_service,
)
from ...database import get_db
from ...dependencies import get_current_user, require_owner
from .schema import (
    BranchCreate,
    BranchUpdate,
    BranchServiceOverride,
    OrganizationCreate,
    ServiceCreate,
    ServiceUpdate,
)

router = APIRouter(
    prefix="/api/owner/catalog",
    tags=["Owner / Reference Data"],
    dependencies=[Depends(require_owner)],
)


@router.get(
    "/organizations", summary="List organizations available to the signed-in owner"
)
def organizations(
    db: Session = Depends(get_db), user: dict = Depends(get_current_user)
):
    return list_organizations(db, user)


@router.post(
    "/organizations", status_code=201, summary="Create another salon organization"
)
def add_organization(
    payload: OrganizationCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    return create_organization(db, user, payload)


@router.get("/branches", summary="List branches in the active organization")
def branches(db: Session = Depends(get_db), user: dict = Depends(get_current_user)):
    return branch_rows(db, user)


@router.post(
    "/branches", status_code=201, summary="Create a branch in the active organization"
)
def add_branch(
    payload: BranchCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    return create_branch(db, user, payload)


@router.patch("/branches/{branch_id}", summary="Update a branch")
def edit_branch(
    branch_id: int,
    payload: BranchUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    return update_branch(db, user, branch_id, payload)


@router.get("/barbers", summary="List barbers in the active organization")
def barbers(
    branch_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    rows = barber_rows(db, user)
    if branch_id is not None:
        rows = [barber for barber in rows if barber["branch_id"] == branch_id]
    return rows


@router.get(
    "/services", summary="List organization services with optional branch pricing"
)
def services(
    branch_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    return list_services(
        db,
        user,
        branch_id,
        include_unavailable=True,
        include_inactive=True,
    )


@router.post("/services", status_code=201, summary="Create an organization service")
def add_service(
    payload: ServiceCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    return create_service(db, user, payload)


@router.patch("/services/{service_id}", summary="Update an organization service")
def edit_service(
    service_id: int,
    payload: ServiceUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    return update_service(db, user, service_id, payload)


@router.put(
    "/branches/{branch_id}/services/{service_id}",
    summary="Set branch-specific service pricing and availability",
)
def override_service(
    branch_id: int,
    service_id: int,
    payload: BranchServiceOverride,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    return set_branch_service_override(db, user, branch_id, service_id, payload)
