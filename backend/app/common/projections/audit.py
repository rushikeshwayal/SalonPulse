"""Organization-aware audit event writer and initial audit projection."""

from __future__ import annotations

from typing import Optional
from sqlalchemy import and_, or_
from sqlalchemy.orm import Session

from ..models import AuditLog, Visit
from .formatting import utc_iso


def add_audit(db: Session, actor: dict, action: str, entity_type: str, entity_id: int,
              before_data: Optional[dict], after_data: Optional[dict], change_note: str = "") -> None:
    db.add(AuditLog(
        organization_id=actor["organization_id"],
        actor_user_id=actor["id"], actor_username=actor["username"], actor_role=actor["role"],
        action=action, entity_type=entity_type, entity_id=entity_id,
        before_data=before_data, after_data=after_data, change_note=change_note,
    ))


def audit_logs_initial(db: Session, user: dict) -> list[dict]:
    query = db.query(AuditLog).filter(AuditLog.organization_id == user["organization_id"])
    if user["role"] == "barber":
        ids = db.query(Visit.id).filter(
            Visit.organization_id == user["organization_id"],
            Visit.barber_id == user["barber_id"],
        ).subquery()
        query = query.filter(or_(
            AuditLog.actor_user_id == user["id"],
            and_(AuditLog.entity_type == "visit", AuditLog.entity_id.in_(ids)),
        ))
    rows = query.order_by(AuditLog.created_at.desc(), AuditLog.id.desc()).limit(20).all()
    return [{
        "id": row.id, "actor_username": row.actor_username, "actor_role": row.actor_role,
        "action": row.action, "entity_type": row.entity_type, "entity_id": row.entity_id,
        "change_note": row.change_note, "created_at": utc_iso(row.created_at),
    } for row in rows]
