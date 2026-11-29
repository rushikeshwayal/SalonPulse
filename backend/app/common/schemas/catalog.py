"""Validated catalog and branch request contracts shared by API modules."""

from typing import Optional
from pydantic import BaseModel, Field


class BranchCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    location: str = Field(min_length=2, max_length=120)


class BranchUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    location: Optional[str] = Field(default=None, min_length=2, max_length=120)


class ServiceCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str = Field(default="", max_length=500)
    category: str = Field(default="", max_length=80)
    default_price: float = Field(ge=0, le=1000000)
    default_duration_minutes: int = Field(default=30, ge=1, le=1440)
    sort_order: int = 0


class ServiceUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    description: Optional[str] = Field(default=None, max_length=500)
    category: Optional[str] = Field(default=None, max_length=80)
    default_price: Optional[float] = Field(default=None, ge=0, le=1000000)
    default_duration_minutes: Optional[int] = Field(default=None, ge=1, le=1440)
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None


class BranchServiceOverride(BaseModel):
    """Branch overrides; null price/duration means inherit organization defaults."""

    price: Optional[float] = Field(default=None, ge=0, le=1000000)
    duration_minutes: Optional[int] = Field(default=None, ge=1, le=1440)
    is_available: Optional[bool] = None


class OrganizationCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    legal_name: str = Field(default="", max_length=200)
    phone: str = Field(default="", max_length=40)
    email: str = Field(default="", max_length=255)
