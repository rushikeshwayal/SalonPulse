"""Feedback inbox projection restricted to the active organization."""

from __future__ import annotations

from sqlalchemy.orm import Session

from ..models import Barber, Branch, Customer, Feedback, RecoveryTask, Visit
from .formatting import utc_iso


def feedback_rows(db: Session, user: dict, limit: int = 20) -> list[dict]:
    query = db.query(Feedback, Visit, Customer, Branch, Barber, RecoveryTask).join(
        Visit, Visit.id == Feedback.visit_id
    ).join(Customer, Customer.id == Visit.customer_id).join(
        Branch, Branch.id == Visit.branch_id
    ).join(Barber, Barber.id == Visit.barber_id).outerjoin(
        RecoveryTask, RecoveryTask.feedback_id == Feedback.id
    ).filter(Visit.organization_id == user["organization_id"])
    if user["role"] == "barber":
        query = query.filter(Visit.barber_id == user["barber_id"])
    rows = query.order_by(Feedback.created_at.desc()).limit(limit).all()
    return [{
        "id": feedback.id, "visit_id": visit.id, "customer_name": customer.name,
        "branch_name": branch.name, "barber_name": barber.name,
        "rating": feedback.rating, "comment": feedback.comment,
        "created_at": utc_iso(feedback.created_at),
        "recovery_task_id": task.id if task else None,
        "recovery_status": task.status if task else None,
    } for feedback, visit, customer, branch, barber, task in rows]
