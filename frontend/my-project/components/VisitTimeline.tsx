"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ClipboardList,
  Edit3,
  History,
  LockKeyhole,
  Plus,
} from "@/components/icons";
import { api, dateTime, money } from "@/lib/api";
import { useWorkspace } from "@/components/WorkspaceProvider";
import type { Visit, VisitHistoryEntry } from "@/lib/types";
import VisitEditor from "@/components/VisitEditor";

interface HistoryTimelineProps {
  visitId: number;
}

function HistoryTimeline({ visitId }: HistoryTimelineProps) {
  const [entries, setEntries] = useState<VisitHistoryEntry[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api<VisitHistoryEntry[]>(`/api/visits/${visitId}/history`)
      .then((result) => {
        if (active) {
          setEntries(result);
        }
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : "History unavailable.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [visitId]);

  if (error) {
    return <p className="alert-error">{error}</p>;
  }

  if (!entries) {
    return <p className="small-muted">Loading versions…</p>;
  }

  if (!entries.length) {
    return (
      <p className="small-muted">
        The original version is the only saved entry.
      </p>
    );
  }

  return (
    <div className="version-list">
      {entries.map((entry, index) => (
        <article className="version-card" key={entry.id}>
          <div className="version-card-top">
            <strong>
              Version {entries.length - index} ·{" "}
              {entry.action === "visit.create" ? "Visit created" : "Visit updated"}
            </strong>
            <time>{dateTime(entry.created_at)}</time>
          </div>

          <p>
            Changed by <strong>{entry.actor_username}</strong> ·{" "}
            {entry.actor_role}
          </p>

          {entry.change_note ? (
            <div className="change-note">{entry.change_note}</div>
          ) : null}

          {entry.before_data ? (
            <details className="snapshot-details">
              <summary>Before this change</summary>
              <pre>{JSON.stringify(entry.before_data, null, 2)}</pre>
            </details>
          ) : (
            <p className="small-muted">Original visit version.</p>
          )}

          {entry.after_data ? (
            <details className="snapshot-details">
              <summary>Saved version</summary>
              <pre>{JSON.stringify(entry.after_data, null, 2)}</pre>
            </details>
          ) : null}
        </article>
      ))}
    </div>
  );
}

interface VisitCardProps {
  visit: Visit;
  onEdit: (visit: Visit) => void;
}

function VisitCard({ visit, onEdit }: VisitCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const serviceLines = visit.service_items?.length
    ? visit.service_items
    : [
        {
          service_name: visit.service_name,
          quantity: 1,
          unit_price: visit.amount,
          line_total: visit.amount,
        },
      ];

  return (
    <details
      id={`visit-${visit.id}`}
      className="visit-accordion"
      onToggle={(event) => setExpanded(event.currentTarget.open)}
    >
      <summary className="visit-summary">
        <span className="visit-number">
          Visit {visit.visit_number || "—"}
        </span>

        <span className="visit-summary-main">
          <strong>{dateTime(visit.completed_at)}</strong>
          <small>
            {visit.service_name} · {money(visit.amount)}
          </small>
        </span>

        {visit.is_latest_visit ? (
          <span className="pill pill-success">Latest visit</span>
        ) : (
          <span className="pill pill-muted">Read only</span>
        )}

        <ChevronDown size={17} className="visit-chevron" />
      </summary>

      {expanded ? (
        <div className="visit-expanded">
          <div className="detail-grid">
            <section className="detail-card">
              <span className="field-kicker">CUSTOMER</span>
              <h3>{visit.customer_name}</h3>

              <div className="detail-line">
                <span>Phone</span>
                <strong>{visit.customer_phone || "Not provided"}</strong>
              </div>

              <div className="detail-line">
                <span>Area</span>
                <strong>{visit.customer_location || "Not provided"}</strong>
              </div>

              <div className="detail-line">
                <span>Visit date</span>
                <strong>{dateTime(visit.completed_at)}</strong>
              </div>
            </section>

            <section className="detail-card">
              <span className="field-kicker">VISIT DETAILS</span>
              <h3>
                {visit.branch_name.replace("The Gentlemen's Club — ", "")}
              </h3>

              <div className="detail-line">
                <span>Barber</span>
                <strong>{visit.barber_name}</strong>
              </div>

              <div className="detail-line">
                <span>Record ID</span>
                <strong>#{visit.id}</strong>
              </div>

              {visit.customer_rating ? (
                <div className="detail-line">
                  <span>Interaction note</span>
                  <strong>
                    {visit.customer_rating}/5 ·{" "}
                    {visit.customer_rating_note || "No note"}
                  </strong>
                </div>
              ) : null}
            </section>
          </div>

          <section className="detail-card detail-services">
            <div className="section-heading-row">
              <span className="field-kicker">SERVICES PROVIDED</span>
              <span className="step-pill">
                {serviceLines.length} lines
              </span>
            </div>

            {serviceLines.map((line, index) => (
              <div className="service-display-row" key={index}>
                <span>
                  {line.service_name}
                  {line.quantity > 1 ? ` × ${line.quantity}` : ""}
                  <small>{money(line.unit_price)} each</small>
                </span>

                <strong>
                  {money(line.line_total ?? line.quantity * line.unit_price)}
                </strong>
              </div>
            ))}

            <div className="form-total">
              <span>Total amount</span>
              <strong>{money(visit.amount)}</strong>
            </div>
          </section>

          {visit.feedback_received ? (
            <section className="detail-card visit-feedback">
              <span className="field-kicker">CUSTOMER FEEDBACK</span>
              <strong>{visit.rating || "—"} / 5</strong>
              {visit.feedback_comment ? (
                <p>{visit.feedback_comment}</p>
              ) : null}
            </section>
          ) : null}

          <div className="visit-card-actions">
            {visit.can_edit ? (
              <button
                type="button"
                className="button-primary button-small"
                onClick={() => onEdit(visit)}
              >
                <Edit3 size={15} />
                Edit latest visit
              </button>
            ) : (
              <span className="read-only-note">
                <LockKeyhole size={14} />
                Older visits are read-only.
              </span>
            )}

            <button
              type="button"
              className="button-quiet button-small"
              onClick={() => setHistoryOpen((open) => !open)}
            >
              <History size={15} />
              {historyOpen ? "Hide version history" : "Version history"}
            </button>
          </div>

          {historyOpen ? (
            <section className="history-section">
              <div className="section-heading-row">
                <div>
                  <h3>Version &amp; audit history</h3>
                  <p>Newest changes first.</p>
                </div>
              </div>

              <HistoryTimeline visitId={visit.id} />
            </section>
          ) : null}
        </div>
      ) : null}
    </details>
  );
}

interface VisitGroup {
  id: string;
  visits: Visit[];
  customer: Visit;
}

interface VisitTimelineProps {
  title?: string;
}

export default function VisitTimeline({
  title = "Customer visits",
}: VisitTimelineProps) {
  const { user, data, refresh } = useWorkspace();

  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Visit | null>(null);
  const [search, setSearch] = useState("");

  const loadVisits = useCallback(async () => {
    try {
      const rows = await api<Visit[]>("/api/visits?limit=100");
      setVisits(rows);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Couldn't load visits.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadVisits();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [loadVisits]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") !== "1") {
      return;
    }

    const timer = window.setTimeout(() => {
      setEditing(null);
      setEditorOpen(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const target = window.location.hash;

    if (!target.startsWith("#visit-")) {
      return;
    }

    const timer = window.setTimeout(() => {
      document
        .getElementById(target.slice(1))
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [visits]);

  const groups = useMemo<VisitGroup[]>(() => {
    const sorted = [...visits].sort(
      (left, right) =>
        new Date(right.completed_at).getTime() -
          new Date(left.completed_at).getTime() || right.id - left.id,
    );

    const groupedVisits = new Map<string, Visit[]>();

    for (const visit of sorted) {
      const customerKey = String(visit.customer_id);

      if (!groupedVisits.has(customerKey)) {
        groupedVisits.set(customerKey, []);
      }

      groupedVisits.get(customerKey)?.push(visit);
    }

    return [...groupedVisits.entries()]
      .map(([id, customerVisits]) => ({
        id,
        visits: customerVisits,
        customer: customerVisits[0],
      }))
      .sort(
        (left, right) =>
          new Date(right.visits[0].completed_at).getTime() -
          new Date(left.visits[0].completed_at).getTime(),
      );
  }, [visits]);

  const filteredGroups = groups.filter((group) =>
    (
      group.customer.customer_name +
      " " +
      (group.customer.customer_phone || "")
    )
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  async function handleSaved() {
    await loadVisits();
    await refresh();
  }

  function openNewVisit() {
    setEditing(null);
    setEditorOpen(true);
  }

  function openVisitForEditing(visit: Visit) {
    setEditing(visit);
    setEditorOpen(true);
  }

  return (
    <div className="page-stack">
      <section className="page-heading-block">
        <div>
          <span className="eyebrow">
            {user?.role === "barber"
              ? "YOUR VISIT HISTORY"
              : "BUSINESS-WIDE RECORDS"}
          </span>
          <h1>{title}</h1>
          <p>
            Visits are grouped by customer, newest first. Older visits remain
            read-only.
          </p>
        </div>

        <button className="button-primary" onClick={openNewVisit}>
          <Plus size={17} />
          Start recording
        </button>
      </section>

      <section className="surface-card">
        <div className="list-toolbar">
          <div>
            <h2>Customer timelines</h2>
            <p>{visits.length} recent visits loaded</p>
          </div>

          <label className="search-field">
            <span className="sr-only">Search visits</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer name or phone"
            />
          </label>
        </div>

        {error ? (
          <p role="alert" className="alert-error">
            {error}
          </p>
        ) : null}

        {loading ? (
          <div className="loading-inline">Loading visit history…</div>
        ) : filteredGroups.length ? (
          <div className="customer-visit-list">
            {filteredGroups.map((group) => {
              const totalVisits = Math.max(
                group.visits.length,
                ...group.visits.map((visit) => visit.visit_count || 0),
              );

              return (
                <details className="customer-group" key={group.id}>
                  <summary className="customer-group-summary">
                    <span className="customer-avatar">
                      {(group.customer.customer_name || "?")
                        .charAt(0)
                        .toUpperCase()}
                    </span>

                    <span className="customer-group-name">
                      <strong>{group.customer.customer_name}</strong>
                      <small>
                        {group.customer.customer_phone || "Phone not added"}
                        {group.customer.customer_location
                          ? ` · ${group.customer.customer_location}`
                          : ""}
                      </small>
                    </span>

                    <span className="pill pill-accent">
                      {group.visits.length === totalVisits
                        ? `${totalVisits} visits`
                        : `${group.visits.length} visible`}
                    </span>

                    <ChevronDown
                      size={17}
                      className="customer-group-chevron"
                    />
                  </summary>

                  <div className="customer-group-body">
                    {group.visits.map((visit, index) => (
                      <VisitCard
                        key={visit.id}
                        visit={{
                          ...visit,
                          visit_number:
                            visit.visit_number ||
                            group.visits.length - index,
                        }}
                        onEdit={openVisitForEditing}
                      />
                    ))}
                  </div>
                </details>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <ClipboardList size={25} />
            <strong>No visits found</strong>
            <p>Record a visit or change your search.</p>
          </div>
        )}
      </section>

      {editorOpen && data ? (
        <VisitEditor
          visit={editing}
          branches={data.branches}
          barbers={data.barbers}
          catalog={data.serviceCatalog}
          userBarberId={user?.barber_id}
          onClose={() => setEditorOpen(false)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}
