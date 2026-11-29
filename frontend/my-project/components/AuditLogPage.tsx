"use client";

import { FileClock } from "@/components/icons";
import { useApiResource } from "@/hooks/useApiResource";
import { dateTime } from "@/lib/api";
import type { AuditLog } from "@/lib/types";

export function AuditLogPage() {
  const {
    data: rows,
    loading,
    error,
  } = useApiResource<AuditLog[]>("/api/audit-logs?limit=100", []);

  return (
    <div className="page-stack">
      <section className="page-heading-block">
        <div>
          <span className="eyebrow">INTERNAL CONTROLS</span>
          <h1>Audit log</h1>
          <p>Management-only history of account actions and visit changes.</p>
        </div>
      </section>

      <section className="surface-card">
        {error ? (
          <p role="alert" className="alert-error">
            {error}
          </p>
        ) : null}

        {loading ? (
          <div className="loading-inline">Loading audit history…</div>
        ) : rows.length ? (
          <div className="audit-list">
            {rows.map((entry) => (
              <article className="audit-row" key={entry.id}>
                <span className="audit-icon">
                  <FileClock size={17} />
                </span>

                <div className="audit-row-main">
                  <div className="audit-row-top">
                    <strong>
                      {entry.actor_username} · {entry.actor_role}
                    </strong>
                    <time>{dateTime(entry.created_at)}</time>
                  </div>

                  <p>
                    {entry.action.replaceAll(".", " · ").replaceAll("_", " ")}
                    {" · "}
                    {entry.entity_type} #{entry.entity_id}
                  </p>

                  {entry.change_note ? (
                    <small>{entry.change_note}</small>
                  ) : null}

                  <details>
                    <summary>Snapshot details</summary>
                    <pre>
                      {JSON.stringify(
                        {
                          before: entry.before_data,
                          after: entry.after_data,
                        },
                        null,
                        2,
                      )}
                    </pre>
                  </details>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <FileClock size={24} />
            <strong>No audit events</strong>
            <p>New activity will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
