"""Mock messaging activity projection scoped to active organization and role."""

from __future__ import annotations

from sqlalchemy.orm import Session

from ..models import Customer, MessageLog, Visit
from .formatting import utc_iso


def message_rows(db: Session, user: dict, limit: int = 10) -> list[dict]:
    query = db.query(MessageLog, Visit, Customer).join(
        Visit, Visit.id == MessageLog.visit_id
    ).join(Customer, Customer.id == Visit.customer_id).filter(
        Visit.organization_id == user["organization_id"]
    )
    if user["role"] == "barber":
        query = query.filter(Visit.barber_id == user["barber_id"])
    return [{
        "id": message.id, "visit_id": visit.id, "customer_name": customer.name,
        "status": message.status, "message": message.message,
        "created_at": utc_iso(message.created_at), "channel": "whatsapp_mock",
    } for message, visit, customer in query.order_by(
        MessageLog.created_at.desc()
    ).limit(limit).all()]
