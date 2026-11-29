"""Shared authorization-aware tenant and domain checks."""

from __future__ import annotations

from typing import Optional
from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..models import Barber, Branch, Customer, Visit


def branch_id_for_user(db: Session, user: dict) -> Optional[int]:
    if user["role"] == "owner":
        return None
    return user.get("branch_id")


def check_branch_access(branch: Branch, user: dict) -> None:
    if branch.organization_id != user.get("organization_id"):
        raise HTTPException(status_code=404, detail="Branch not found in this organization.")
    if user["role"] == "barber" and branch.id != user.get("branch_id"):
        raise HTTPException(status_code=403, detail="You can only access your assigned branch.")


def check_customer_access(customer: Customer, user: dict) -> None:
    if customer.organization_id != user.get("organization_id"):
        raise HTTPException(status_code=404, detail="Customer not found in this organization.")


def check_visit_access(visit: Visit, user: dict) -> None:
    if visit.organization_id != user.get("organization_id"):
        raise HTTPException(status_code=404, detail="Visit not found in this organization.")
    if user["role"] == "barber" and visit.barber_id != user.get("barber_id"):
        raise HTTPException(status_code=403, detail="You can only access visits assigned to your barber account.")


def latest_customer_visit_id(db: Session, customer_id: int) -> Optional[int]:
    latest = db.query(Visit.id).filter(
        Visit.customer_id == customer_id
    ).order_by(Visit.completed_at.desc(), Visit.id.desc()).first()
    return latest[0] if latest else None


def check_latest_visit_editable(db: Session, visit: Visit) -> None:
    latest_id = latest_customer_visit_id(db, visit.customer_id)
    if latest_id != visit.id:
        raise HTTPException(
            status_code=409,
            detail="This is an older customer visit and is read-only. Only the customer's latest visit can be edited.",
        )


def visible_customers_query(db: Session, user: dict):
    query = db.query(Customer).filter(Customer.organization_id == user["organization_id"])
    if user["role"] == "barber":
        visit_customer_ids = db.query(Visit.customer_id).filter(
            Visit.organization_id == user["organization_id"],
            Visit.barber_id == user["barber_id"],
        ).distinct()
        query = query.filter(Customer.id.in_(visit_customer_ids))
    return query
