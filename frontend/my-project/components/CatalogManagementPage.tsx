"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, money } from "@/lib/api";
import type { Branch, ManagedCatalogService } from "@/lib/types";

type ServiceDraft = {
  name: string;
  category: string;
  description: string;
  default_price: string;
  default_duration_minutes: string;
};

type BranchPricingDraft = {
  price: string;
  duration_minutes: string;
  is_available: boolean;
};

const emptyService: ServiceDraft = {
  name: "",
  category: "",
  description: "",
  default_price: "",
  default_duration_minutes: "30",
};

function toBranchDraft(service: ManagedCatalogService): BranchPricingDraft {
  return {
    price: service.price_override == null ? "" : String(service.price_override),
    duration_minutes:
      service.duration_override_minutes == null
        ? ""
        : String(service.duration_override_minutes),
    is_available: service.is_available,
  };
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  min,
  step,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  min?: string;
  step?: string;
}) {
  return (
    <label className="field-label catalog-field">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        min={min}
        step={step}
      />
    </label>
  );
}

export default function CatalogManagementPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchId, setBranchId] = useState("");
  const [services, setServices] = useState<ManagedCatalogService[]>([]);
  const [drafts, setDrafts] = useState<Record<number, BranchPricingDraft>>({});
  const [serviceDrafts, setServiceDrafts] = useState<
    Record<number, ServiceDraft>
  >({});
  const [newService, setNewService] = useState<ServiceDraft>(emptyService);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadServices = useCallback(async (selectedBranchId: string) => {
    if (!selectedBranchId) {
      setServices([]);
      setDrafts({});
      setServiceDrafts({});
      return;
    }
    const rows = await api<ManagedCatalogService[]>(
      "/api/owner/catalog/services?branch_id=" +
        encodeURIComponent(selectedBranchId),
    );
    setServices(rows);
    setDrafts(
      Object.fromEntries(
        rows.map((service) => [service.id, toBranchDraft(service)]),
      ),
    );
    setServiceDrafts(
      Object.fromEntries(
        rows.map((service) => [
          service.id,
          {
            name: service.name,
            category: service.category || "",
            description: service.description || "",
            default_price: String(service.default_price),
            default_duration_minutes: String(service.default_duration_minutes),
          },
        ]),
      ),
    );
  }, []);

  useEffect(() => {
    let active = true;
    api<Branch[]>("/api/owner/catalog/branches")
      .then((rows) => {
        if (!active) return;
        setBranches(rows);
        setLoading(true);
        setBranchId(rows[0] ? String(rows[0].id) : "");
      })
      .catch((cause) => {
        if (active)
          setError(
            cause instanceof Error ? cause.message : "Unable to load branches.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!branchId) return;
    let active = true;
    const timer = window.setTimeout(() => {
      loadServices(branchId)
        .catch((cause) => {
          if (active)
            setError(
              cause instanceof Error
                ? cause.message
                : "Unable to load the catalog.",
            );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [branchId, loadServices]);

  function updateBranchDraft(id: number, patch: Partial<BranchPricingDraft>) {
    setDrafts((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));
  }

  function updateServiceDraft(id: number, patch: Partial<ServiceDraft>) {
    setServiceDrafts((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));
  }

  async function saveBranchPricing(service: ManagedCatalogService) {
    const draft = drafts[service.id];
    if (!draft) return;
    const price = draft.price.trim() === "" ? null : Number(draft.price);
    const duration =
      draft.duration_minutes.trim() === ""
        ? null
        : Number(draft.duration_minutes);
    if (
      price !== null &&
      (!Number.isFinite(price) || price < 0 || price > 1_000_000)
    ) {
      setError("Enter a valid branch price between ₹0 and ₹10,00,000.");
      return;
    }
    if (
      duration !== null &&
      (!Number.isInteger(duration) || duration < 1 || duration > 1440)
    ) {
      setError("Duration must be between 1 and 1,440 minutes.");
      return;
    }
    setSavingId(service.id);
    setError("");
    setNotice("");
    try {
      await api(
        "/api/owner/catalog/branches/" + branchId + "/services/" + service.id,
        {
          method: "PUT",
          body: JSON.stringify({
            price,
            duration_minutes: duration,
            is_available: draft.is_available,
          }),
        },
      );
      await loadServices(branchId);
      setNotice("Branch settings saved for " + service.name + ".");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to save branch pricing.",
      );
    } finally {
      setSavingId(null);
    }
  }

  async function saveOrganizationDefaults(service: ManagedCatalogService) {
    const draft = serviceDrafts[service.id];
    if (!draft) return;
    const price = Number(draft.default_price);
    const duration = Number(draft.default_duration_minutes);
    if (
      !draft.name.trim() ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 1_000_000
    ) {
      setError("Enter a service name and a valid organization price.");
      return;
    }
    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
      setError("Default duration must be between 1 and 1,440 minutes.");
      return;
    }
    setSavingId(service.id);
    setError("");
    setNotice("");
    try {
      await api("/api/owner/catalog/services/" + service.id, {
        method: "PATCH",
        body: JSON.stringify({
          name: draft.name.trim(),
          category: draft.category.trim(),
          description: draft.description.trim(),
          default_price: price,
          default_duration_minutes: duration,
        }),
      });
      await loadServices(branchId);
      setNotice("Organization defaults updated for " + draft.name.trim() + ".");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update service defaults.",
      );
    } finally {
      setSavingId(null);
    }
  }

  async function createOrganizationService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(newService.default_price);
    const duration = Number(newService.default_duration_minutes);
    if (
      !newService.name.trim() ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 1_000_000
    ) {
      setError("Enter a service name and a valid default price.");
      return;
    }
    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
      setError("Default duration must be between 1 and 1,440 minutes.");
      return;
    }
    setCreating(true);
    setError("");
    setNotice("");
    try {
      await api("/api/owner/catalog/services", {
        method: "POST",
        body: JSON.stringify({
          name: newService.name.trim(),
          category: newService.category.trim(),
          description: newService.description.trim(),
          default_price: price,
          default_duration_minutes: duration,
        }),
      });
      setNewService(emptyService);
      await loadServices(branchId);
      setNotice("Service added to the organization catalog.");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to create the service.",
      );
    } finally {
      setCreating(false);
    }
  }

  const selectedBranch = branches.find(
    (branch) => String(branch.id) === branchId,
  );

  return (
    <div className="page-stack">
      <section className="page-heading-block">
        <div>
          <span className="eyebrow">ORGANIZATION SETTINGS</span>
          <h1>Service catalog &amp; pricing</h1>
          <p>
            Set organization-wide defaults, then customize prices, durations and
            availability for each branch.
          </p>
        </div>
      </section>

      {error ? (
        <p role="alert" className="alert-error">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="catalog-success">
          {notice}
        </p>
      ) : null}

      <section className="surface-card catalog-branch-picker">
        <div>
          <span className="eyebrow">BRANCH PRICING VIEW</span>
          <h2>{selectedBranch?.name || "Select a branch"}</h2>
          <p>
            {selectedBranch?.location ||
              "Choose a branch to configure its prices."}
          </p>
        </div>
        <label className="field-label catalog-branch-select">
          Configure branch
          <select
            value={branchId}
            onChange={(event) => {
              setLoading(true);
              setBranchId(event.target.value);
            }}
          >
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="surface-card">
        <div className="section-heading-row">
          <div>
            <h2>Organization service defaults</h2>
            <p>
              Every branch inherits these values until it sets its own override.
            </p>
          </div>
        </div>
        {loading ? (
          <div className="loading-inline">Loading service catalog…</div>
        ) : services.length ? (
          <div className="catalog-service-list">
            {services.map((service) => {
              const draft = serviceDrafts[service.id];
              if (!draft) return null;
              return (
                <article className="catalog-service-card" key={service.id}>
                  <div className="catalog-service-title">
                    <div>
                      <strong>{service.name}</strong>
                      <small>
                        {service.category || "Uncategorized"} ·{" "}
                        {service.is_active ? "Active" : "Archived"}
                      </small>
                    </div>
                    <span className="catalog-default-price">
                      {money(service.default_price)}
                    </span>
                  </div>
                  <div className="catalog-form-grid">
                    <Field
                      label="Service name"
                      value={draft.name}
                      onChange={(value) =>
                        updateServiceDraft(service.id, { name: value })
                      }
                    />
                    <Field
                      label="Category"
                      value={draft.category}
                      onChange={(value) =>
                        updateServiceDraft(service.id, { category: value })
                      }
                    />
                    <Field
                      label="Default price (₹)"
                      type="number"
                      min="0"
                      step="0.01"
                      value={draft.default_price}
                      onChange={(value) =>
                        updateServiceDraft(service.id, { default_price: value })
                      }
                    />
                    <Field
                      label="Default duration (minutes)"
                      type="number"
                      min="1"
                      step="1"
                      value={draft.default_duration_minutes}
                      onChange={(value) =>
                        updateServiceDraft(service.id, {
                          default_duration_minutes: value,
                        })
                      }
                    />
                    <label className="field-label catalog-field catalog-field-wide">
                      Description
                      <input
                        value={draft.description}
                        onChange={(event) =>
                          updateServiceDraft(service.id, {
                            description: event.target.value,
                          })
                        }
                        placeholder="Optional service details"
                      />
                    </label>
                  </div>
                  <div className="catalog-card-actions">
                    <span className="catalog-inherit-note">
                      Branch overrides remain unchanged.
                    </span>
                    <button
                      className="button-secondary"
                      type="button"
                      disabled={savingId === service.id}
                      onClick={() => saveOrganizationDefaults(service)}
                    >
                      {savingId === service.id
                        ? "Saving…"
                        : "Save organization default"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <strong>No services configured</strong>
            <p>Add your first service below.</p>
          </div>
        )}
      </section>

      <section className="surface-card">
        <div className="section-heading-row">
          <div>
            <h2>Branch-specific pricing</h2>
            <p>
              Leave price or duration blank to inherit the organization default.
              Disable services independently at each branch.
            </p>
          </div>
        </div>
        {loading ? (
          <div className="loading-inline">Loading branch pricing…</div>
        ) : services.length ? (
          <div className="catalog-branch-list">
            {services.map((service) => {
              const draft = drafts[service.id];
              if (!draft) return null;
              return (
                <article className="catalog-branch-service" key={service.id}>
                  <div className="catalog-service-title">
                    <div>
                      <strong>{service.name}</strong>
                      <small>
                        Organization default: {money(service.default_price)} ·{" "}
                        {service.default_duration_minutes} min
                      </small>
                    </div>
                    <span
                      className={
                        draft.is_available
                          ? "catalog-status available"
                          : "catalog-status unavailable"
                      }
                    >
                      {draft.is_available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <div className="catalog-form-grid">
                    <Field
                      label="Branch price (₹)"
                      type="number"
                      min="0"
                      step="0.01"
                      value={draft.price}
                      onChange={(value) =>
                        updateBranchDraft(service.id, { price: value })
                      }
                      placeholder={"Inherit " + money(service.default_price)}
                    />
                    <Field
                      label="Branch duration (minutes)"
                      type="number"
                      min="1"
                      step="1"
                      value={draft.duration_minutes}
                      onChange={(value) =>
                        updateBranchDraft(service.id, {
                          duration_minutes: value,
                        })
                      }
                      placeholder={
                        "Inherit " + service.default_duration_minutes + " min"
                      }
                    />
                  </div>
                  <div className="catalog-card-actions">
                    <label className="catalog-availability-toggle">
                      <input
                        type="checkbox"
                        checked={draft.is_available}
                        onChange={(event) =>
                          updateBranchDraft(service.id, {
                            is_available: event.target.checked,
                          })
                        }
                      />
                      <span>
                        Offer this service at{" "}
                        {selectedBranch?.name || "this branch"}
                      </span>
                    </label>
                    <button
                      className="button-primary"
                      type="button"
                      disabled={savingId === service.id}
                      onClick={() => saveBranchPricing(service)}
                    >
                      {savingId === service.id
                        ? "Saving…"
                        : "Save branch pricing"}
                    </button>
                  </div>
                  <p className="catalog-inherit-note">
                    {draft.price.trim() === ""
                      ? "Price follows organization default."
                      : "Custom branch price: " + money(Number(draft.price))}
                    {" · "}
                    {draft.duration_minutes.trim() === ""
                      ? "Duration follows organization default."
                      : "Custom duration: " + draft.duration_minutes + " min"}
                  </p>
                </article>
              );
            })}
          </div>
        ) : null}
      </section>

      <section className="surface-card">
        <div className="section-heading-row">
          <div>
            <h2>Add an organization service</h2>
            <p>Create it once; configure each branch independently above.</p>
          </div>
        </div>
        <form
          className="catalog-create-form"
          onSubmit={createOrganizationService}
        >
          <div className="catalog-form-grid">
            <Field
              label="Service name"
              value={newService.name}
              onChange={(value) =>
                setNewService((current) => ({ ...current, name: value }))
              }
              placeholder="e.g. Premium haircut"
            />
            <Field
              label="Category"
              value={newService.category}
              onChange={(value) =>
                setNewService((current) => ({ ...current, category: value }))
              }
              placeholder="e.g. Hair"
            />
            <Field
              label="Default price (₹)"
              type="number"
              min="0"
              step="0.01"
              value={newService.default_price}
              onChange={(value) =>
                setNewService((current) => ({
                  ...current,
                  default_price: value,
                }))
              }
              placeholder="300"
            />
            <Field
              label="Default duration (minutes)"
              type="number"
              min="1"
              step="1"
              value={newService.default_duration_minutes}
              onChange={(value) =>
                setNewService((current) => ({
                  ...current,
                  default_duration_minutes: value,
                }))
              }
            />
            <label className="field-label catalog-field catalog-field-wide">
              Description
              <input
                value={newService.description}
                onChange={(event) =>
                  setNewService((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Optional service description"
              />
            </label>
          </div>
          <div className="catalog-card-actions">
            <span className="catalog-inherit-note">
              New services start with the organization default at every branch.
            </span>
            <button
              className="button-primary"
              type="submit"
              disabled={creating}
            >
              {creating ? "Adding…" : "Add service"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
