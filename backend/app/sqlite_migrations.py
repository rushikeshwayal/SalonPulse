"""Small additive schema upgrades for the local SQLite development database.

Production PostgreSQL remains managed exclusively by Supabase SQL migrations.
SQLite create_all() does not add columns to existing tables, so these upgrades
must run before demo seeding on an existing local database.
"""

from __future__ import annotations

from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine


def _add_column_if_missing(engine: Engine, table: str, column: str, definition: str) -> None:
    inspector = inspect(engine)
    if table not in inspector.get_table_names():
        return
    existing = {item["name"] for item in inspector.get_columns(table)}
    if column not in existing:
        with engine.begin() as connection:
            connection.execute(text(f'ALTER TABLE "{table}" ADD COLUMN "{column}" {definition}'))


def upgrade_local_sqlite_schema(engine: Engine) -> None:
    """Upgrade the original single-salon SQLite schema without deleting data."""
    if engine.dialect.name != "sqlite":
        return

    # Base.metadata.create_all() must run first so organizations/services exist.
    _add_column_if_missing(
        engine, "branches", "organization_id",
        "INTEGER REFERENCES organizations(id)",
    )
    _add_column_if_missing(
        engine, "customers", "organization_id",
        "INTEGER REFERENCES organizations(id)",
    )
    _add_column_if_missing(
        engine, "visits", "organization_id",
        "INTEGER REFERENCES organizations(id)",
    )
    _add_column_if_missing(
        engine, "audit_logs", "organization_id",
        "INTEGER REFERENCES organizations(id)",
    )
    _add_column_if_missing(
        engine, "visit_services", "service_id",
        "INTEGER REFERENCES services(id)",
    )

    with engine.begin() as connection:
        connection.execute(text("""
            INSERT INTO organizations
                (name, legal_name, phone, email, created_at, updated_at)
            SELECT
                'SalonPulse Demo Organization', '', '', '',
                CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            WHERE NOT EXISTS (SELECT 1 FROM organizations)
        """))
        organization_id = connection.execute(
            text("SELECT MIN(id) FROM organizations")
        ).scalar_one()

        connection.execute(text(
            "UPDATE branches SET organization_id = :org_id "
            "WHERE organization_id IS NULL"
        ), {"org_id": organization_id})

        # Existing customers are assigned to the organization serving most of
        # their visits; customers without visits go to the legacy organization.
        connection.execute(text("""
            UPDATE customers
            SET organization_id = COALESCE(
                (
                    SELECT b.organization_id
                    FROM visits v
                    JOIN branches b ON b.id = v.branch_id
                    WHERE v.customer_id = customers.id
                      AND b.organization_id IS NOT NULL
                    GROUP BY b.organization_id
                    ORDER BY COUNT(*) DESC
                    LIMIT 1
                ),
                :org_id
            )
            WHERE organization_id IS NULL
        """), {"org_id": organization_id})

        connection.execute(text("""
            UPDATE visits
            SET organization_id = (
                SELECT b.organization_id FROM branches b WHERE b.id = visits.branch_id
            )
            WHERE organization_id IS NULL
        """))
        connection.execute(text(
            "UPDATE audit_logs SET organization_id = :org_id "
            "WHERE organization_id IS NULL"
        ), {"org_id": organization_id})

        # Existing owner accounts receive membership in the legacy organization.
        connection.execute(text("""
            INSERT INTO organization_memberships
                (organization_id, staff_user_id, role, is_active, created_at)
            SELECT :org_id, id, 'owner', 1, CURRENT_TIMESTAMP
            FROM staff_users
            WHERE role = 'owner'
              AND NOT EXISTS (
                SELECT 1 FROM organization_memberships m
                WHERE m.organization_id = :org_id AND m.staff_user_id = staff_users.id
              )
        """), {"org_id": organization_id})

        # Seed the original catalog once for the legacy organization.
        catalog = [
            ("Haircut", 300, 30, 1),
            ("Beard Trim", 150, 20, 2),
            ("Haircut + Beard", 450, 45, 3),
            ("Hair Wash", 100, 15, 4),
            ("Hair Color", 700, 60, 5),
        ]
        for name, price, duration, sort_order in catalog:
            connection.execute(text("""
                INSERT INTO services
                    (organization_id, name, description, category, default_price,
                     default_duration_minutes, is_active, sort_order, created_at, updated_at)
                SELECT :org_id, :name, '', '', :price, :duration, 1, :sort_order,
                       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
                WHERE NOT EXISTS (
                    SELECT 1 FROM services
                    WHERE organization_id = :org_id AND lower(name) = lower(:name)
                )
            """), {
                "org_id": organization_id, "name": name, "price": price,
                "duration": duration, "sort_order": sort_order,
            })
