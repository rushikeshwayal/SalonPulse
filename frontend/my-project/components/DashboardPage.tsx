"use client";

import Link from "next/link";

import {
    ArrowUpRight,
    CalendarCheck2,
    CircleDollarSign,
    MessageCircle,
    Scissors,
    UsersRound,
} from "@/components/icons";
import { money } from "@/lib/api";
import { useWorkspace } from "@/components/WorkspaceProvider";
import type { BarberInsight, BranchInsight } from "@/lib/types";

type DashboardRole = "owner" | "barber";

interface DashboardPageProps {
    role: DashboardRole;
}

interface StatCardProps {
    label: string;
    value: string;
    hint: string;
    icon: typeof CircleDollarSign;
}

function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
    return (
        <article className="stat-card">
            <div className="stat-card-top">
                <span>{label}</span>
                <span className="stat-icon">
                    <Icon size={18} />
                </span>
            </div>
            <strong>{value}</strong>
            <small>{hint}</small>
        </article>
    );
}

export default function DashboardPage({ role }: DashboardPageProps) {
    const { data } = useWorkspace();

    if (!data) {
        return null;
    }

    const dashboard = data.dashboard;
    const isOwner = role === "owner";

    const maxBranchRevenue = Math.max(
        1,
        ...data.insights.branches.map((branch) => branch.revenue),
    );
    const maxBarberRevenue = Math.max(
        1,
        ...data.insights.barbers.map((barber) => barber.revenue),
    );

    return (
        <div className="page-stack">
            <section className="welcome-hero">
                <div>
                    <span className="eyebrow">
                        {isOwner ? "OWNER OVERVIEW" : "YOUR WORKSPACE"}
                    </span>

                    <h1>
                        {isOwner ? (
                            <>
                                Your business,
                                <br />
                                <span>at a glance.</span>
                            </>
                        ) : (
                            <>
                                Every visit.
                                <br />
                                <span>Every detail.</span>
                            </>
                        )}
                    </h1>

                    <p>
                        {isOwner
                            ? "Understand branch performance, service revenue, and guest experience."
                            : "Record customers and keep each visit accurate and traceable."}
                    </p>
                </div>

                <Link
                    href={isOwner ? "/owner/visits?new=1" : "/barber/visits?new=1"}
                    className="button-primary"
                >
                    <Scissors size={17} />
                    Start recording
                </Link>
            </section>

            <section className="stats-grid">
                <StatCard
                    label={isOwner ? "Completed visits" : "Your visits"}
                    value={String(dashboard.total_visits || 0)}
                    hint={isOwner ? "Across all stores" : "Assigned to your account"}
                    icon={CalendarCheck2}
                />

                <StatCard
                    label={isOwner ? "Service revenue" : "Your service total"}
                    value={money(dashboard.revenue)}
                    hint="Recorded visit value"
                    icon={CircleDollarSign}
                />

                <StatCard
                    label="Average rating"
                    value={
                        dashboard.average_rating == null
                            ? "—"
                            : Number(dashboard.average_rating).toFixed(1)
                    }
                    hint={`From ${dashboard.feedback_count || 0} feedback responses`}
                    icon={MessageCircle}
                />

                <StatCard
                    label={isOwner ? "Open recovery tasks" : "Repeat customers"}
                    value={
                        isOwner
                            ? String(dashboard.open_recovery_tasks || 0)
                            : `${dashboard.repeat_customer_rate || 0}%`
                    }
                    hint={isOwner ? "Need follow-up" : "Returned to your chair"}
                    icon={UsersRound}
                />
            </section>

            {isOwner ? (
                <OwnerPerformance
                    branches={data.insights.branches}
                    barbers={data.insights.barbers}
                    maxBranchRevenue={maxBranchRevenue}
                    maxBarberRevenue={maxBarberRevenue}
                />
            ) : (
                <BarberFocus />
            )}
        </div>
    );
}

interface OwnerPerformanceProps {
    branches: BranchInsight[];
    barbers: BarberInsight[];
    maxBranchRevenue: number;
    maxBarberRevenue: number;
}

function OwnerPerformance({
    branches,
    barbers,
    maxBranchRevenue,
    maxBarberRevenue,
}: OwnerPerformanceProps) {
    return (
        <div className="dashboard-columns">
            <section className="surface-card">
                <div className="section-heading-row">
                    <div>
                        <h2>Branch performance</h2>
                        <p>Revenue and customer ratings by store.</p>
                    </div>

                    <Link href="/owner/finance" className="inline-link">
                        Finance
                        <ArrowUpRight size={15} />
                    </Link>
                </div>

                <div className="bars-list">
                    {branches.map((branch) => (
                        <div className="bar-row" key={branch.branch_name}>
                            <div className="bar-row-top">
                                <strong>
                                    {branch.branch_name.replace("The Gentlemen's Club — ", "")}
                                </strong>
                                <b>{money(branch.revenue)}</b>
                            </div>

                            <div className="bar-track">
                                <span
                                    style={{
                                        width: `${(branch.revenue / maxBranchRevenue) * 100}%`,
                                    }}
                                />
                            </div>

                            <small>
                                {branch.visits} visits · Average rating{" "}
                                {branch.average_rating == null
                                    ? "—"
                                    : Number(branch.average_rating).toFixed(1)}
                            </small>
                        </div>
                    ))}

                    {branches.length === 0 ? (
                        <p className="empty-note">
                            Branch statistics appear as visits are recorded.
                        </p>
                    ) : null}
                </div>
            </section>

            <section className="surface-card">
                <div className="section-heading-row">
                    <div>
                        <h2>Employee performance</h2>
                        <p>Recorded service value by barber.</p>
                    </div>
                </div>

                <div className="bars-list">
                    {barbers.map((barber) => (
                        <div className="bar-row" key={barber.barber_name}>
                            <div className="bar-row-top">
                                <strong>{barber.barber_name}</strong>
                                <b>{money(barber.revenue)}</b>
                            </div>

                            <div className="bar-track">
                                <span
                                    style={{
                                        width: `${(barber.revenue / maxBarberRevenue) * 100}%`,
                                    }}
                                />
                            </div>

                            <small>
                                {barber.branch_name.replace("The Gentlemen's Club — ", "")} ·{" "}
                                {barber.visits} visits · {barber.feedback_count} reviews
                            </small>
                        </div>
                    ))}

                    {barbers.length === 0 ? (
                        <p className="empty-note">
                            Employee statistics appear as visits are recorded.
                        </p>
                    ) : null}
                </div>
            </section>
        </div>
    );
}

function BarberFocus() {
    return (
        <section className="surface-card">
            <div className="section-heading-row">
                <div>
                    <h2>Today&apos;s focus</h2>
                    <p>Keep check-ins accurate and review recent records.</p>
                </div>

                <Link href="/barber/visits" className="inline-link">
                    Customer visits
                    <ArrowUpRight size={15} />
                </Link>
            </div>

            <div className="quick-actions-grid">
                <Link href="/barber/visits?new=1" className="quick-action">
                    <span className="quick-action-icon">
                        <Scissors size={18} />
                    </span>
                    <strong>Record a visit</strong>
                    <small>Add customer, services and total.</small>
                </Link>

                <Link href="/barber/customers" className="quick-action">
                    <span className="quick-action-icon">
                        <UsersRound size={18} />
                    </span>
                    <strong>Your customers</strong>
                    <small>Review feedback from visits served.</small>
                </Link>

                <Link href="/barber/notifications" className="quick-action">
                    <span className="quick-action-icon">
                        <MessageCircle size={18} />
                    </span>
                    <strong>Notifications</strong>
                    <small>Feedback on your visits.</small>
                </Link>
            </div>
        </section>
    );
}
