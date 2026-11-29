"""Shared authentication and account routes for both panels."""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models import StaffUser
from ...schemas import ChangePasswordRequest, LoginRequest
from ...security import (
    TOKEN_TTL_SECONDS, actor_view, create_access_token, hash_password, verify_password,
)
from ..projections.audit import add_audit

router = APIRouter(tags=["Common / Authentication"])


def _authenticate(identifier: str, password: str, db: Session) -> dict:
    normalized = identifier.strip().casefold()
    user = db.query(StaffUser).filter(
        or_(func.lower(StaffUser.username) == normalized, func.lower(StaffUser.email) == normalized)
    ).first()
    if not user or not user.is_active or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect username/email or password.")
    return {
        "access_token": create_access_token(user),
        "token_type": "bearer",
        "user": actor_view(user),
        "expires_in": TOKEN_TTL_SECONDS,
    }


@router.post("/api/auth/login", summary="Sign in using username/email and password")
def auth_login(payload: LoginRequest, db: Session = Depends(get_db)):
    """JSON login endpoint retained for the web application and existing clients."""
    return _authenticate(payload.identifier, payload.password, db)


@router.post("/api/auth/token", summary="Swagger username/password authorization")
def auth_token(
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    """OAuth2 password-flow endpoint used by Swagger UI's Authorize dialog.

    Swagger submits standard form fields (username/password), and receives the
    same JWT response as the JSON login route. The username field accepts email.
    """
    return _authenticate(form.username, form.password, db)


@router.get("/api/auth/me", summary="Get the signed-in account")
def auth_me(user: dict = Depends(get_current_user)):
    return user


@router.post("/api/auth/change-password", summary="Change the signed-in account password")
def auth_change_password(payload: ChangePasswordRequest, user: dict = Depends(get_current_user),
                         db: Session = Depends(get_db)):
    record = db.get(StaffUser, user["id"])
    if not record or not verify_password(payload.current_password, record.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    if payload.current_password == payload.new_password:
        raise HTTPException(status_code=400, detail="Choose a different new password.")
    before = {"must_change_password": record.must_change_password}
    record.password_hash = hash_password(payload.new_password)
    record.must_change_password = False
    record.updated_at = datetime.utcnow()
    add_audit(db, user, "credential.change", "staff_user", record.id, before,
              {"must_change_password": False}, "Password changed by account holder")
    db.commit()
    return {"status": "ok", "user": {**user, "must_change_password": False}}
