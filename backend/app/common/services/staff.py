"""Owner staff directory restricted to the active organization."""

from sqlalchemy.orm import Session

from ...models import Barber, Branch, OrganizationMembership, StaffUser


def list_staff(db: Session, user: dict) -> list[dict]:
    organization_id = user["organization_id"]
    member_ids = db.query(OrganizationMembership.staff_user_id).filter(
        OrganizationMembership.organization_id == organization_id,
        OrganizationMembership.is_active.is_(True),
    )
    staff_rows = db.query(StaffUser).filter(StaffUser.id.in_(member_ids)).order_by(
        StaffUser.role, StaffUser.display_name
    ).all()
    barber_ids = [staff.barber_id for staff in staff_rows if staff.barber_id]
    barbers = {
        barber.id: barber for barber in db.query(Barber).filter(Barber.id.in_(barber_ids)).all()
    } if barber_ids else {}
    branch_ids = {barber.branch_id for barber in barbers.values()}
    branches = {
        branch.id: branch for branch in db.query(Branch).filter(
            Branch.id.in_(branch_ids), Branch.organization_id == organization_id
        ).all()
    } if branch_ids else {}
    return [{
        "id": staff.id, "username": staff.username, "email": staff.email,
        "display_name": staff.display_name, "role": staff.role, "barber_id": staff.barber_id,
        "branch_name": branches.get(barbers[staff.barber_id].branch_id).name
            if staff.barber_id in barbers and barbers[staff.barber_id].branch_id in branches else "",
        "is_active": staff.is_active, "must_change_password": staff.must_change_password,
    } for staff in staff_rows]
