"use client";

import { useState } from "react";
import { MessageSquareText, X } from "@/components/icons";
import { api, dateTime, money } from "@/lib/api";
import { useWorkspace } from "@/components/WorkspaceProvider";
import type { Customer, Review } from "@/lib/types";

export default function CustomerDirectory() {
  const { data } = useWorkspace();

  const [selected, setSelected] = useState<Customer | null>(null);
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [visitCount, setVisitCount] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function openCustomer(customer: Customer) {
    setSelected(customer);
    setReviews(null);
    setError("");
    setBusy(true);

    try {
      const result = await api<{
        customer: Customer;
        visit_count: number;
        review_count: number;
        reviews: Review[];
      }>(`/api/customers/${customer.id}/reviews`);

      setReviews(result.reviews);
      setVisitCount(result.visit_count);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Couldn't load feedback.",
      );
      setReviews([]);
    } finally {
      setBusy(false);
    }
  }

  const customers = data?.customers || [];

  return (
    <div className="page-stack">
      <section className="page-heading-block">
        <div>
          <span className="eyebrow">CUSTOMER DIRECTORY</span>
          <h1>Your customers</h1>
          <p>
            Barbers see only customers they have served. Open a customer to
            review feedback linked to their visits.
          </p>
        </div>
      </section>

      {customers.length ? (
        <div className="customer-directory-grid">
          {customers.map((customer) => (
            <button
              className="customer-directory-card"
              type="button"
              key={customer.id}
              onClick={() => openCustomer(customer)}
            >
              <span className="customer-avatar">
                {(customer.name || "?").charAt(0).toUpperCase()}
              </span>

              <span className="customer-directory-main">
                <strong>{customer.name}</strong>
                <small>{customer.phone || "Phone not added"}</small>
                <small>{customer.location || "Area not added"}</small>
              </span>

              <span className="customer-directory-side">
                <b>
                  {customer.visit_count}{" "}
                  {customer.visit_count === 1 ? "visit" : "visits"}
                </b>
                <small>
                  {customer.last_visit
                    ? `Last ${dateTime(customer.last_visit)}`
                    : "See feedback"}
                </small>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <section className="surface-card empty-state">
          <MessageSquareText size={24} />
          <strong>No customers yet</strong>
          <p>Customers appear here after you record a visit.</p>
        </section>
      )}

      {selected ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <section
            className="modal-card review-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reviewTitle"
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">CUSTOMER PROFILE</span>
                <h2 id="reviewTitle">{selected.name} · Feedback</h2>
                <p>
                  Reviews are tied to the visit where the customer submitted
                  them.
                </p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="review-stats">
              <div>
                <strong>{visitCount}</strong>
                <span>Visits served</span>
              </div>
              <div>
                <strong>{reviews?.length ?? "—"}</strong>
                <span>Reviews received</span>
              </div>
            </div>

            {error ? (
              <p className="alert-error">{error}</p>
            ) : null}

            {busy ? (
              <div className="loading-inline">Loading feedback…</div>
            ) : reviews?.length ? (
              <div className="review-list">
                {reviews.map((review) => (
                  <article className="review-card" key={review.id}>
                    <div className="review-card-top">
                      <span className="pill pill-accent">
                        Visit {review.visit_number}
                      </span>
                      <time>
                        {dateTime(review.created_at || review.completed_at)}
                      </time>
                    </div>

                    <div className="review-stars">
                      <span>
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </span>
                      <b>{review.rating}/5</b>
                    </div>

                    <div className="review-service">
                      <strong>{review.service_name}</strong>
                      <b>{money(review.amount)}</b>
                    </div>

                    {review.comment ? (
                      <p className="review-comment">{review.comment}</p>
                    ) : (
                      <p className="small-muted">
                        Star rating submitted without a written comment.
                      </p>
                    )}

                    <small className="small-muted">
                      {dateTime(review.completed_at)} · {review.branch_name}
                    </small>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <MessageSquareText size={24} />
                <strong>No reviews yet</strong>
                <p>
                  This customer hasn&apos;t submitted feedback on your visits.
                </p>
              </div>
            )}

            <div className="modal-actions">
              <button
                className="button-secondary"
                type="button"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
