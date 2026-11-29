"""Recovery queue projection restricted to the active organization."""

from __future__ import annotations

from sqlalchemy.orm import Session

from ..models import Barber, Branch, Customer, Feedback, RecoveryTask, Visit
from .formatting import utc_iso


def task_rows(db: Session, user: dict, limit: int = 20) -> list[dict]:
    query = db.query(RecoveryTask, Feedback, Visit, Customer, Branch, Barber).join(
        Feedback, Feedback.id == RecoveryTask.feedback_id
    ).join(Visit, Visit.id == Feedback.visit_id).join(
        Customer, Customer.id == Visit.customer_id
    ).join(Branch, Branch.id == Visit.branch_id).join(
        Barber, Barber.id == Visit.barber_id
    ).filter(Visit.organization_id == user["organization_id"])
    if user["role"] == "barber":
        query = query.filter(Visit.barber_id == user["barber_id"])
    rows = query.order_by(RecoveryTask.created_at.desc()).limit(limit).all()
    return [{
        "id": task.id, "feedback_id": feedback.id, "visit_id": visit.id,
        "customer_name": customer.name, "branch_name": branch.name,
        "barber_name": barber.name, "rating": feedback.rating,
        "comment": feedback.comment, "status": task.status,
        "resolution_note": task.resolution_note, "created_at": utc_iso(task.created_at),
    } for task, feedback, visit, customer, branch, barber in rows]
