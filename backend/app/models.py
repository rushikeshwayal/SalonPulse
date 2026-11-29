"""Compatibility exports for shared domain ORM models.

The actual table declarations are grouped by domain under app.common.models.
"""

from .common.models import (
    AuditLog, Barber, Branch, BranchServicePricing, Customer, CustomerRating,
    Feedback, MessageLog, Organization, OrganizationMembership, RecoveryTask,
    Service, StaffUser, Visit, VisitService,
)

__all__ = [
    "AuditLog", "Barber", "Branch", "BranchServicePricing", "Customer",
    "CustomerRating", "Feedback", "MessageLog", "Organization",
    "OrganizationMembership", "RecoveryTask", "Service", "StaffUser",
    "Visit", "VisitService",
]
