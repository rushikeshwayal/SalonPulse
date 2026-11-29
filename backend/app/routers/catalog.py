"""Legacy catalog URLs backed by organization-aware catalog projections."""

from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user
from ..common.projections.catalog import barber_rows, branch_rows, service_rows

router = APIRouter()


@router.get("/api/service-catalog")
def get_service_catalog(db: Session = Depends(get_db), user: dict = Depends(get_current_user)):
    branch_id = user.get("branch_id") if user["role"] == "barber" else None
    return service_rows(db, user, branch_id)


@router.get("/api/branches")
def get_branches(db: Session = Depends(get_db), user: dict = Depends(get_current_user)):
    return branch_rows(db, user)


@router.get("/api/barbers")
def get_barbers(branch_id: Optional[int] = None, db: Session = Depends(get_db),
                user: dict = Depends(get_current_user)):
    rows = barber_rows(db, user)
    return [barber for barber in rows if branch_id is None or barber["branch_id"] == branch_id]
