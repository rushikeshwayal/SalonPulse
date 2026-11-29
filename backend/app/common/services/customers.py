"""Tenant-scoped customer search and visit-linked review history."""

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ...models import Barber, Branch, Customer, Feedback, Visit
from ..projections.customers import customer_rows
from ..projections.formatting import normalize_phone, utc_iso


def list_customers(db: Session, user: dict) -> list[dict]:
    return customer_rows(db, user)


def search_customers(db: Session, user: dict, q: str) -> list[dict]:
    term, digits = q.strip(), normalize_phone(q.strip())
    matches = []
    for customer in customer_rows(db, user):
        name_match = term.casefold() in customer["name"].casefold()
        phone_digits = normalize_phone(customer["phone"])
        phone_match = bool(digits) and (
            phone_digits == digits or (len(digits) >= 3 and digits in phone_digits)
        )
        if name_match or phone_match:
            matches.append(customer)
    if digits:
        matches.sort(key=lambda customer: normalize_phone(customer["phone"]) != digits)
    return matches[:10]


def get_customer_review_history(db: Session, user: dict, customer_id: int) -> dict:
    customer = db.query(Customer).filter(
        Customer.id == customer_id,
        Customer.organization_id == user["organization_id"],
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")

    query = db.query(Visit, Branch, Barber, Feedback).join(
        Branch, Branch.id == Visit.branch_id
    ).join(Barber, Barber.id == Visit.barber_id).outerjoin(
        Feedback, Feedback.visit_id == Visit.id
    ).filter(
        Visit.customer_id == customer_id,
        Visit.organization_id == user["organization_id"],
    )
    if user["role"] == "barber":
        query = query.filter(Visit.barber_id == user["barber_id"])
    rows = query.order_by(Visit.completed_at.desc(), Visit.id.desc()).all()
    if user["role"] == "barber" and not rows:
        raise HTTPException(status_code=404, detail="Customer not found in your visit history.")

    visit_count = len(rows)
    reviews = []
    for index, (visit, branch, barber, feedback) in enumerate(rows):
        if feedback:
            reviews.append({
                "id": feedback.id, "visit_id": visit.id,
                "visit_number": visit_count - index,
                "completed_at": utc_iso(visit.completed_at),
                "service_name": visit.service_name, "amount": visit.amount,
                "branch_name": branch.name, "barber_name": barber.name,
                "rating": feedback.rating, "comment": feedback.comment or "",
                "created_at": utc_iso(feedback.created_at),
            })
    return {
        "customer": {
            "id": customer.id, "name": customer.name,
            "phone": customer.phone or "", "location": customer.location or "",
        },
        "visit_count": visit_count, "review_count": len(reviews), "reviews": reviews,
    }
