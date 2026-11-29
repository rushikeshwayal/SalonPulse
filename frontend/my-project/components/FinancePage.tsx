"use client";

import { ClipboardList, Wallet } from "@/components/icons";
import { money } from "@/lib/api";
import { useWorkspace } from "@/components/WorkspaceProvider";

export function FinancePage() {
  const { data } = useWorkspace();

  if (!data) {
    return null;
  }

  const branches = data.insights.branches || [];
  const maxRevenue = Math.max(1, ...branches.map((branch) => branch.revenue));

  const averageTicket = data.dashboard.total_visits
    ? data.dashboard.revenue / data.dashboard.total_visits
    : 0;

  return (
    <div className="page-stack">
      <section className="page-heading-block">
        <div>
          <span className="eyebrow">BUSINESS PERFORMANCE</span>
          <h1>Finance &amp; revenue</h1>
          <p>
            Recorded service totals by store; this is visit value, not a full
            accounting ledger.
          </p>
        </div>
      </section>

      <section className="stats-grid stats-grid-three">
        <article className="stat-card">
          <div className="stat-card-top">
            <span>Total recorded service value</span>
            <span className="stat-icon">
              <Wallet size={18} />
            </span>
          </div>
          <strong>{money(data.dashboard.revenue)}</strong>
          <small>Across recorded visits</small>
        </article>

        <article className="stat-card">
          <div className="stat-card-top">
            <span>Visits</span>
            <span className="stat-icon">
              <ClipboardList size={18} />
            </span>
          </div>
          <strong>{data.dashboard.total_visits}</strong>
          <small>Saved customer visits</small>
        </article>

        <article className="stat-card">
          <div className="stat-card-top">
            <span>Average ticket</span>
            <span className="stat-icon">
              <Wallet size={18} />
            </span>
          </div>
          <strong>{money(averageTicket)}</strong>
          <small>Recorded value per visit</small>
        </article>
      </section>

      <section className="surface-card">
        <div className="section-heading-row">
          <div>
            <h2>Revenue by branch</h2>
            <p>From saved customer visits.</p>
          </div>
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
                    width: `${(branch.revenue / maxRevenue) * 100}%`,
                  }}
                />
              </div>

              <small>{branch.visits} visits recorded</small>
            </div>
          ))}

          {!branches.length ? (
            <p className="empty-note">
              Revenue data will appear as visits are recorded.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
