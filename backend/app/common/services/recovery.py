"""Organization-scoped recovery queue operations."""

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ...models import Feedback, RecoveryTask, Visit
from ...schemas import RecoveryUpdate
from ..projections.audit import add_audit
from ..projections.recovery import task_rows
from ..projections.serializers import task_json


def list_tasks(db: Session, user: dict, status: str | None = None, limit: int = 20) -> list[dict]:
    rows = task_rows(db, user, limit)
    if status:
        if status not in {"open", "in_progress", "resolved"}:
            raise HTTPException(400, detail="Invalid status.")
        rows = [row for row in rows if row["status"] == status]
    return rows


def update_task(db: Session, user: dict, task_id: int, payload: RecoveryUpdate) -> dict:
    task = db.query(RecoveryTask).join(
        Feedback, Feedback.id == RecoveryTask.feedback_id
    ).join(Visit, Visit.id == Feedback.visit_id).filter(
        RecoveryTask.id == task_id,
        Visit.organization_id == user["organization_id"],
    ).first()
    if not task:
        raise HTTPException(404, detail="Recovery task not found.")
    before = task_json(db, task)
    task.status, task.resolution_note = payload.status, payload.resolution_note.strip()
    db.flush()
    add_audit(db, user, "recovery_task.update", "recovery_task", task.id, before,
              task_json(db, task), payload.resolution_note[:500])
    db.commit()
    db.refresh(task)
    return task_json(db, task)
