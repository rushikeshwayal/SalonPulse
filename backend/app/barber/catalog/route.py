"""Barber reference data restricted to the assigned organization and branch."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ...common.projections.catalog import barber_rows, branch_rows, service_rows
from ...database import get_db
from ...dependencies import get_current_user, require_barber

router = APIRouter(
    prefix="/api/barber/catalog",
    tags=["Barber / Reference Data"],
    dependencies=[Depends(require_barber)],
)


@router.get("/branches", summary="Get the assigned branch")
def branches(db: Session = Depends(get_db), user: dict = Depends(get_current_user)):
    return branch_rows(db, user)


@router.get("/barbers", summary="List barbers at the assigned branch")
def barbers(
    branch_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    rows = barber_rows(db, user)
    if branch_id is not None:
        rows = [barber for barber in rows if barber["branch_id"] == branch_id]
    return rows


@router.get("/services", summary="Get services and prices for the assigned branch")
def services(db: Session = Depends(get_db), user: dict = Depends(get_current_user)):
    return service_rows(db, user, user.get("branch_id"))
