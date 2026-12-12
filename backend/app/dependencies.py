"""Authentication and role-based authorization dependencies."""

from typing import Any
from fastapi import Depends, HTTPException, Request

User = dict[str, Any]


def get_current_user(request: Request) -> User:
    """Return the authenticated user from the current request."""
    user = getattr(request.state, "user", None)

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Please sign in to continue.",
        )

    return user


def require_owner(
    user: User = Depends(get_current_user),
) -> User:
    """Allow access only to authenticated owners."""
    if user.get("role") != "owner":
        raise HTTPException(
            status_code=403,
            detail="Owner access required.",
        )

    return user


def require_barber(
    user: User = Depends(get_current_user),
) -> User:
    """Allow access only to assigned barber accounts."""
    if user.get("role") != "barber" or not user.get("barber_id"):
        raise HTTPException(
            status_code=403,
            detail="Barber access required.",
        )

    return user
