"use client";

import { ClipboardList } from "@/components/icons";
import { useApiResource } from "@/hooks/useApiResource";
import { dateTime } from "@/lib/api";
import type { Feedback } from "@/lib/types";

export function FeedbackInbox() {
  const {
    data: rows,
    loading,
    error,
  } = useApiResource<Feedback[]>("/api/feedback?limit=100", []);

  return (
    <div className="page-stack">
      <section className="page-heading-block">
        <div>
          <span className="eyebrow">CUSTOMER EXPERIENCE</span>
          <h1>Feedback inbox</h1>
          <p>Customer ratings and comments linked to their visit.</p>
        </div>
      </section>

      <section className="surface-card">
        {error ? (
          <p role="alert" className="alert-error">
            {error}
          </p>
        ) : null}

        {loading ? (
          <div className="loading-inline">Loading feedback…</div>
        ) : rows.length ? (
          <div className="management-list">
            {rows.map((feedback) => (
              <article className="management-row" key={feedback.id}>
                <div className="rating-number">{feedback.rating}/5</div>

                <div className="management-row-main">
                  <strong>
                    {feedback.customer_name} ·{" "}
                    {feedback.branch_name.replace(
                      "The Gentlemen's Club — ",
                      "",
                    )}
                  </strong>

                  <p>{feedback.comment || "No written comment."}</p>

                  <small>
                    {feedback.barber_name} · {dateTime(feedback.created_at)} ·{" "}
                    {feedback.recovery_task_id
                      ? `Recovery task #${feedback.recovery_task_id}`
                      : "No recovery task"}
                  </small>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <ClipboardList size={24} />
            <strong>No feedback yet</strong>
            <p>Customer reviews will appear here when submitted.</p>
          </div>
        )}
      </section>
    </div>
  );
}
