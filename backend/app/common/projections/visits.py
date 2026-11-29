"""Organization-scoped visit list with service and feedback snapshots."""

from __future__ import annotations

from sqlalchemy.orm import Session

from ..models import Barber, Branch, Customer, CustomerRating, Feedback, Visit, VisitService
from .formatting import utc_iso
from .visit_history import visit_sequence_by_id


def visit_rows(db: Session, user: dict, limit: int = 20) -> list[dict]:
    query = db.query(Visit, Customer, Branch, Barber, Feedback, CustomerRating).join(
        Customer, Customer.id == Visit.customer_id
    ).join(Branch, Branch.id == Visit.branch_id).join(
        Barber, Barber.id == Visit.barber_id
    ).outerjoin(Feedback, Feedback.visit_id == Visit.id).outerjoin(
        CustomerRating, CustomerRating.visit_id == Visit.id
    ).filter(Visit.organization_id == user["organization_id"])
    if user["role"] == "barber":
        query = query.filter(Visit.barber_id == user["barber_id"])
    rows = query.order_by(Visit.completed_at.desc(), Visit.id.desc()).limit(limit).all()
    visit_ids = [visit.id for visit, *_ in rows]
    customer_sequence = visit_sequence_by_id(db, user["organization_id"])
    service_map: dict[int, list[dict]] = {}
    if visit_ids:
        for line in db.query(VisitService).filter(VisitService.visit_id.in_(visit_ids)).order_by(VisitService.id).all():
            service_map.setdefault(line.visit_id, []).append({
                "service_id": line.service_id, "service_name": line.service_name,
                "quantity": line.quantity, "unit_price": line.unit_price, "line_total": line.line_total,
            })
    return [{
        "id": visit.id, "customer_id": customer.id, "customer_name": customer.name,
        "customer_phone": customer.phone, "customer_location": customer.location or "",
        "branch_id": branch.id, "branch_name": branch.name,
        "barber_id": barber.id, "barber_name": barber.name,
        "service_name": visit.service_name, "service_items": service_map.get(visit.id, []),
        "amount": visit.amount, "completed_at": utc_iso(visit.completed_at),
        "feedback_requested": visit.feedback_requested, "feedback_received": feedback is not None,
        "rating": feedback.rating if feedback else None,
        "feedback_comment": feedback.comment if feedback else None,
        "feedback_created_at": utc_iso(feedback.created_at) if feedback else None,
        "customer_rating": customer_rating.rating if customer_rating else None,
        "customer_rating_note": customer_rating.note if customer_rating else "",
        "visit_number": customer_sequence.get(visit.id, (1, 1, False))[0],
        "visit_count": customer_sequence.get(visit.id, (1, 1, False))[1],
        "is_latest_visit": customer_sequence.get(visit.id, (1, 1, False))[2],
        "can_edit": (
            customer_sequence.get(visit.id, (1, 1, False))[2]
            and (user["role"] == "owner" or visit.barber_id == user.get("barber_id"))
        ),
    } for visit, customer, branch, barber, feedback, customer_rating in rows]
