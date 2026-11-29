# Phase 2 — Frontend Architecture Audit

**Baseline:** `main` at `bc1572084d0535071ee59969d3318313f2cbcb54`  
**Application:** `frontend/my-project` (Next.js App Router)  
**Delivery:** All Phase 2 changes stay in PR #4; no merge until final review.

## Guardrails

- Preserve authentication, role routing, organization/branch context, catalog pricing, visit history/correction, and existing API contracts.
- Keep FastAPI authoritative for authorization, validation, pricing, and persistence.
- Preserve strict TypeScript.
- Do not remove legacy static frontend assets until deployment and reference usage are conclusively migrated.
- Prefer small, cohesive changes over splitting components only by line count.

## 2.1 Shared API client

- Reformatted `lib/api.ts` for readability without changing request behavior.
- Preserved token injection, relative API paths, `cache: "no-store"`, JSON content-type handling, and existing API error/status semantics.
- No API endpoint or payload contract was changed.

## 2.2 Workspace and authentication state

- `WorkspaceProvider` owns the authenticated user, bootstrap payload, initial loading state, and bootstrap error.
- `WorkspaceFrame` owns presentation-only profile modal state and the barber notification badge count.
- The bootstrap sequence intentionally checks `/api/auth/me` before `/api/bootstrap`: the first request enforces the temporary-password gate, while the second loads role-aware workspace projections. Keep this order until the backend offers a single contract that preserves that gate.
- Provider and login handling now clear the token only for HTTP 401 responses. Network/server failures retain the token and surface a recoverable error. The login effect also ignores late responses after unmount.
- The frame withholds route content while the authenticated role and requested owner/barber route disagree.
- Notification-count requests ignore stale responses after effect cleanup.
- Repository consumer review found `refresh` is used by `VisitTimeline` after a successful save. The mutable `setData` setter had no consumers and has been removed from the public context API; provider state remains private.
- No change to backend authorization, password-change behavior, or bootstrap response shape.

## 2.3 Feature component boundaries

- Split the former combined management module into `FeedbackInbox.tsx`, `AuditLogPage.tsx`, and `FinancePage.tsx`; retained `ManagementPages.tsx` as a compatibility export.
- Extracted debounced customer lookup from `VisitEditor` into `hooks/useCustomerSearch.ts`. The hook owns debounce, stale-response protection, query-keyed results, loading, and error state.
- Kept customer selection, visit form state, catalog resolution, and visit payload construction inside `VisitEditor`; these responsibilities are coupled to the visit workflow and pricing contract.
- Kept catalog form controls local because there is no second consumer that justifies a shared abstraction.

## 2.4 Consistent asynchronous UI patterns

- Added `hooks/useApiResource.ts` for repeated read-only request state (data, loading, error, and stale-response cleanup).
- Adopted it in feedback inbox, audit log, and barber notifications.
- Kept mutation-heavy catalog and visit workflows local because their save state and post-mutation refresh behavior are feature-specific.
- Customer review lookup remains local to the selected-customer interaction rather than being forced into the generic resource hook.

## 2.5 Dead code, dependencies, and deployment

- Confirmed FastAPI still serves `frontend/index.html` at `/` and mounts the legacy `frontend/` assets at `/static`.
- The repository-level Vercel configuration bundles the legacy frontend for the Python serverless entrypoint. The separate Next.js deployment does not make these fallback assets safe to delete.
- Updated the root README to distinguish the Next.js production frontend from the retained FastAPI legacy fallback.
- Reviewed the Next.js dependency manifest against application and tooling configuration. No dependency removal or speculative upgrade is justified.
- No legacy assets, backend routes, or dependencies were deleted.

## Final validation checklist

### Automated checks
- [ ] Frontend `npm run lint` passes on the final PR head.
- [ ] Frontend `npm run build` passes on the final PR head.
- [ ] Backend workflow passes on the final PR head.
- [ ] Review dependency advisory output; distinguish existing advisories from regressions.

### Final code review
- [ ] Review all PR file changes and ensure no accidental API, route, or UI contract changes.
- [ ] Confirm no secrets, generated build artifacts, or unrelated files were added.
- [ ] Confirm branch-specific changes are confined to PR #4 and `main` remains untouched.

### End-of-phase browser verification
- [ ] Login, invalid/expired token, and temporary API outage recovery.
- [ ] Forced password change and sign-out.
- [ ] Owner/barber route access and workspace bootstrap/navigation.
- [ ] Branch-specific catalog values and service availability.
- [ ] Visit creation, correction/history behavior, and server-authoritative totals.
- [ ] Customer search debounce and stale-result behavior.
- [ ] Notifications and profile modal behavior.

This audit records code inspection and implementation decisions. Unchecked browser items are not claimed as manually tested.
