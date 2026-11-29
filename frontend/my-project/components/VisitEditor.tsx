"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Trash2, X } from "@/components/icons";
import {
  api,
  fromLocalDateTimeInput,
  toLocalDateTimeInput,
} from "@/lib/api";
import { useCustomerSearch } from "@/hooks/useCustomerSearch";
import type {
  Barber,
  Branch,
  ServiceCatalogItem,
  Visit,
} from "@/lib/types";

interface Line {
  service_name: string;
  quantity: number;
  unit_price: number;
}

interface Props {
  visit?: Visit | null;
  branches: Branch[];
  barbers: Barber[];
  catalog: ServiceCatalogItem[];
  userBarberId?: number | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

export default function VisitEditor({
  visit,
  branches,
  barbers,
  catalog,
  userBarberId,
  onClose,
  onSaved,
}: Props) {
  const [mode, setMode] = useState<"new" | "returning">(
    visit ? "returning" : "new",
  );
  const [name, setName] = useState(visit?.customer_name || "");
  const [phone, setPhone] = useState(visit?.customer_phone || "");
  const [location, setLocation] = useState(visit?.customer_location || "");
  const [customerId, setCustomerId] = useState<number | null>(
    visit?.customer_id || null,
  );
  const [query, setQuery] = useState("");
  const [branchId, setBranchId] = useState(
    visit?.branch_id || branches[0]?.id || 0,
  );
  const [barberId, setBarberId] = useState(
    visit?.barber_id || userBarberId || barbers[0]?.id || 0,
  );
  const [when, setWhen] = useState(
    toLocalDateTimeInput(visit?.completed_at),
  );
  const [consent, setConsent] = useState(
    Boolean(visit?.feedback_requested),
  );
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [branchCatalog, setBranchCatalog] = useState<
    Array<ServiceCatalogItem & { price?: number }>
  >(catalog);

  const [lines, setLines] = useState<Line[]>(
    visit?.service_items?.length
      ? visit.service_items.map((item) => ({
          service_name: item.service_name,
          quantity: item.quantity,
          unit_price: item.unit_price,
        }))
      : [
          {
            service_name: visit?.service_name || catalog[0]?.name || "Haircut",
            quantity: 1,
            unit_price:
              visit?.amount ?? catalog[0]?.default_price ?? 300,
          },
        ],
  );

  const total = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity * line.unit_price, 0),
    [lines],
  );

  const showMatches =
    mode === "returning" && query.trim().length >= 2 && !visit;
  const customerSearch = useCustomerSearch(showMatches, query);

  const availableBarbers = useMemo(
    () => barbers.filter((barber) => barber.branch_id === branchId),
    [barbers, branchId],
  );

  const effectiveBarberId =
    userBarberId ??
    (availableBarbers.some((barber) => barber.id === barberId)
      ? barberId
      : availableBarbers[0]?.id ?? barberId);

  useEffect(() => {
    let active = true;

    const endpoint =
      userBarberId != null
        ? "/api/barber/catalog/services"
        : `/api/owner/catalog/services?branch_id=${encodeURIComponent(
            String(branchId),
          )}`;

    api<
      Array<
        ServiceCatalogItem & {
          price?: number;
          is_available?: boolean;
          is_active?: boolean;
        }
      >
    >(endpoint)
      .then((rows) => {
        if (!active) {
          return;
        }

        const choices = rows.filter(
          (row) => row.is_available !== false && row.is_active !== false,
        );

        setBranchCatalog(choices);

        if (!visit && choices.length) {
          setLines((currentLines) =>
            currentLines.map((line) => {
              const match =
                choices.find((item) => item.name === line.service_name) ||
                choices[0];

              return {
                ...line,
                service_name: match.name,
                unit_price: match.price ?? match.default_price,
              };
            }),
          );
        }
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load prices for this branch.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [branchId, userBarberId, visit]);

  function updateLine(index: number, patch: Partial<Line>) {
    setLines((currentLines) =>
      currentLines.map((line, lineIndex) =>
        lineIndex === index ? { ...line, ...patch } : line,
      ),
    );
  }

  function chooseService(index: number, value: string) {
    const item = branchCatalog.find((service) => service.name === value);

    updateLine(index, {
      service_name: value,
      unit_price:
        item?.price ?? item?.default_price ?? lines[index].unit_price,
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (
        !lines.length ||
        lines.some(
          (line) =>
            !line.service_name || line.quantity < 1 || line.unit_price < 0,
        )
      ) {
        throw new Error("Add at least one valid service.");
      }

      if (mode === "returning" && !customerId) {
        throw new Error("Select a returning customer.");
      }

      if (!visit && mode === "new" && (!name.trim() || !phone.trim())) {
        throw new Error("Customer name and phone are required.");
      }

      if (visit && !reason.trim()) {
        throw new Error("Add a reason for this correction.");
      }

      const common = {
        branch_id: Number(branchId),
        barber_id: Number(effectiveBarberId),
        completed_at: fromLocalDateTimeInput(when),
        services: lines.map((line) => ({
          service_name: line.service_name,
          quantity: Number(line.quantity),
          unit_price: Number(line.unit_price),
        })),
      };

      let path = "/api/visits";
      let method = "POST";
      let payload: Record<string, unknown>;

      if (visit) {
        path += `/${visit.id}`;
        method = "PATCH";
        payload = {
          ...common,
          customer_id: customerId,
          messaging_consent: consent,
          change_note: reason.trim(),
        };
      } else if (mode === "returning") {
        payload = {
          ...common,
          customer_id: customerId,
          messaging_consent: consent,
        };
      } else {
        payload = {
          ...common,
          customer_name: name.trim(),
          customer_phone: phone.trim(),
          customer_location: location.trim(),
          messaging_consent: consent,
        };
      }

      const result = await api<{ visit: Visit; notice?: string }>(path, {
        method,
        body: JSON.stringify(payload),
      });

      await onSaved();
      onClose();

      window.dispatchEvent(
        new CustomEvent("salonpulse-toast", {
          detail: result.notice
            ? `Visit saved. ${result.notice}`
            : visit
              ? "Visit updated; prior version preserved."
              : "Customer visit recorded.",
        }),
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not save visit.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="modal-card visit-editor-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visitEditorTitle"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">
              {visit ? "VERSIONED CORRECTION" : "CUSTOMER CHECK-IN"}
            </span>
            <h2 id="visitEditorTitle">
              {visit ? "Edit latest visit" : "Start recording"}
            </h2>
            <p>Every service and correction is saved with the visit.</p>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form className="form-stack" onSubmit={save}>
          {!visit ? (
            <section className="form-section">
              <div className="section-heading-row">
                <div>
                  <h3>Customer</h3>
                  <p>
                    Register a customer or choose one you have served.
                  </p>
                </div>
              </div>

              <div className="segmented-switch">
                <button
                  type="button"
                  className={mode === "new" ? "selected" : ""}
                  onClick={() => {
                    setMode("new");
                    setCustomerId(null);
                  }}
                >
                  New customer
                </button>

                <button
                  type="button"
                  className={mode === "returning" ? "selected" : ""}
                  onClick={() => {
                    setMode("returning");
                    setCustomerId(null);
                  }}
                >
                  Returning
                </button>
              </div>

              {mode === "new" ? (
                <div className="form-grid-two">
                  <label className="field-label">
                    Customer name
                    <input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      required
                    />
                  </label>

                  <label className="field-label">
                    Phone number
                    <input
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      inputMode="tel"
                      autoComplete="tel"
                      required
                    />
                  </label>

                  <label className="field-label form-span-two">
                    Area (optional)
                    <input
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      placeholder="Neighbourhood or area"
                    />
                  </label>
                </div>
              ) : (
                <div className="form-stack compact-stack">
                  <label className="field-label">
                    Search customers you&apos;ve served
                    <input
                      value={query}
                      onChange={(event) => {
                        setQuery(event.target.value);
                        setCustomerId(null);
                      }}
                      placeholder="Name or phone"
                    />
                  </label>

                  {customerSearch.error ? (
                    <p role="alert" className="alert-error">
                      {customerSearch.error}
                    </p>
                  ) : null}

                  {customerSearch.loading ? (
                    <p className="small-muted">Searching customers…</p>
                  ) : null}

                  {showMatches && customerSearch.customers.length ? (
                    <div className="search-match-list">
                      {customerSearch.customers.map((customer) => (
                        <button
                          className={
                            customerId === customer.id
                              ? "search-match selected"
                              : "search-match"
                          }
                          key={customer.id}
                          type="button"
                          onClick={() => {
                            setCustomerId(customer.id);
                            setName(customer.name);
                          }}
                        >
                          <strong>{customer.name}</strong>
                          <span>
                            {customer.phone || "Phone not saved"} ·{" "}
                            {customer.visit_count} visits
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="small-muted">
                      {query.trim().length < 2
                        ? "Search by at least two characters to find a customer."
                        : customerSearch.loading
                          ? "Searching…"
                          : "No matching customers found."}
                    </p>
                  )}

                  {customerId ? (
                    <p className="selected-inline">
                      Selected customer: {name}
                    </p>
                  ) : null}
                </div>
              )}
            </section>
          ) : (
            <div className="selected-customer-banner">
              <strong>{visit.customer_name}</strong>
              <span>
                {visit.customer_phone || "Phone not added"} · Visit #{visit.id}
              </span>
              <small>
                Customer assignment is locked for visit corrections.
              </small>
            </div>
          )}

          <section className="form-section">
            <div className="section-heading-row">
              <div>
                <h3>Visit details</h3>
                <p>
                  Record when the visit happened and who provided the service.
                </p>
              </div>
            </div>

            <div className="form-grid-two">
              <label className="field-label">
                Branch
                <select
                  value={branchId}
                  onChange={(event) => setBranchId(Number(event.target.value))}
                  required
                >
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name.replace("The Gentlemen's Club — ", "")}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                Barber
                <select
                  value={effectiveBarberId}
                  onChange={(event) => setBarberId(Number(event.target.value))}
                  required
                >
                  {availableBarbers.map((barber) => (
                    <option key={barber.id} value={barber.id}>
                      {barber.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field-label">
              Visit date &amp; time
              <input
                type="datetime-local"
                value={when}
                onChange={(event) => setWhen(event.target.value)}
                required
              />
            </label>

            {visit ? (
              <label className="field-label">
                Reason for correction (saved in history)
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder="e.g. Corrected service price"
                  required
                />
              </label>
            ) : null}
          </section>

          <section className="form-section">
            <div className="section-heading-row">
              <div>
                <h3>Services</h3>
                <p>
                  Prices shown for the selected branch. The server confirms
                  the final catalog price when saving.
                </p>
              </div>

              <span className="step-pill">
                {lines.length} line{lines.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="service-editor-list">
              {lines.map((line, index) => (
                <div className="service-editor-row" key={index}>
                  <label className="field-label">
                    Service
                    <select
                      value={line.service_name}
                      onChange={(event) =>
                        chooseService(index, event.target.value)
                      }
                    >
                      {branchCatalog.map((service) => (
                        <option key={service.name} value={service.name}>
                          {service.name} · ₹
                          {(service.price ?? service.default_price).toLocaleString(
                            "en-IN",
                          )}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field-label">
                    Qty
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={line.quantity}
                      onChange={(event) =>
                        updateLine(index, {
                          quantity: Math.max(1, Number(event.target.value)),
                        })
                      }
                      required
                    />
                  </label>

                  <label className="field-label">
                    Price (₹)
                    <input
                      type="number"
                      min={0}
                      max={100000}
                      value={line.unit_price}
                      readOnly
                      aria-label="Branch catalog price"
                      title="Prices are managed in the branch catalog."
                    />
                  </label>

                  <button
                    type="button"
                    className="remove-line-button"
                    disabled={lines.length <= 1}
                    onClick={() =>
                      setLines((currentLines) =>
                        currentLines.filter(
                          (_, lineIndex) => lineIndex !== index,
                        ),
                      )
                    }
                    aria-label="Remove service"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="button-add-line"
              disabled={lines.length >= 10}
              onClick={() =>
                setLines((currentLines) => [
                  ...currentLines,
                  {
                    service_name: branchCatalog[0]?.name || "Haircut",
                    quantity: 1,
                    unit_price:
                      branchCatalog[0]?.price ??
                      branchCatalog[0]?.default_price ??
                      300,
                  },
                ])
              }
            >
              <Plus size={16} />
              Add another service
            </button>

            <div className="form-total">
              <span>Total amount</span>
              <strong>
                {total.toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 2,
                })}
              </strong>
            </div>
          </section>

          {!visit ? (
            <label className="consent-row">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>Customer agreed to receive feedback messages</span>
            </label>
          ) : null}

          {error ? (
            <p role="alert" className="alert-error">
              {error}
            </p>
          ) : null}

          <div className="modal-actions">
            <button
              type="button"
              className="button-secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="button-primary"
              disabled={busy}
            >
              {busy
                ? "Saving…"
                : visit
                  ? "Save changes"
                  : "Complete check-in"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
