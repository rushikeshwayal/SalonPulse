# Phase 2 — Frontend Architecture Audit

**Baseline:** `main` at merge commit `bc1572084d0535071ee59969d3318313f2cbcb54`  
**Application:** `frontend/my-project` (Next.js App Router)

## Guardrails

- Preserve authentication, role routing, organization/branch context, catalog pricing, and visit history/correction behavior.
- Keep FastAPI authoritative for authorization, validation, pricing, and persistence.
- Preserve strict TypeScript.
- Do not remove the legacy static frontend until deployment and reference usage are verified.
- Make small, reviewable changes and run lint/build checks after each meaningful slice.

## Initial findings

1. **HTTP client readability:** `lib/api.ts` contains the shared request client and date/currency helpers, but its compressed formatting makes behavior and edge cases difficult to review. This is the first cleanup candidate.
2. **Workspace state boundaries:** `WorkspaceProvider` owns authentication/bootstrap state and exposes a broad mutable `setData`; `WorkspaceFrame` independently loads barber notification counts. Review state ownership and refresh behavior before moving responsibilities.
3. **Large feature components:** `VisitEditor` and `CatalogManagementPage` contain substantial form, validation, request, and presentation logic. Extract only cohesive pieces after identifying clear boundaries; avoid splitting solely by line count.
4. **Repeated request lifecycle:** feedback, audit, catalog, and notification screens each implement local loading/error/request effects. Determine whether a small reusable hook is justified, without hiding feature-specific behavior.
5. **Route structure:** route pages are mostly thin wrappers around shared feature components. Keep this pattern where it is clear; don't add wrapper abstractions without reuse.
6. **Legacy frontend coexistence:** older static assets remain outside `frontend/my-project`. The Next.js README identifies the Next.js app as production UI, but deployment configuration and references must be checked before deleting legacy files.
7. **Tooling:** strict TypeScript is enabled. Available scripts are `dev`, `build`, `start`, and `lint`; no dedicated frontend test script is currently declared.

## Workspace/auth review findings

1. **Transient failures were treated as expired sessions:** the provider previously removed the session token and redirected to login for every `/api/auth/me` or `/api/bootstrap` failure. A network interruption or server error could therefore sign a user out unnecessarily. The provider now clears the token and redirects only for an HTTP 401; other failures retain the token and show a retry action.
2. **Role redirects could briefly expose the wrong route:** the frame redirected in an effect but could render the route before navigation completed. It now keeps workspace content behind the loading screen while the current path and authenticated role disagree. Backend authorization remains authoritative.
3. **Notification requests could update stale state:** the barber notification-count request did not ignore late responses after the user/role changed or the frame unmounted. It now guards state updates with an effect cleanup flag.
4. **Login flow review:** existing login, forced-password-change, and post-login role routing remain in place. The login page's token check clears an invalid token; no endpoint or payload contract was changed in this slice.

These are targeted lifecycle fixes, not a redesign of the authentication model. Manual browser verification of valid login, invalid/expired token, temporary API outage, forced password change, sign-out, and owner/barber route access is still required.

## Phase 2 implementation notes

### 2.2 Workspace/auth state
- The provider now clears the stored token and redirects only when the auth/bootstrap request returns HTTP 401. Other failures retain the session and are surfaced with a retry action.
- The workspace frame prevents content for a mismatched owner/barber route from rendering while the role redirect is pending.
- Barber notification-count requests ignore late responses after effect cleanup.
- Existing login, forced-password-change, and sign-out request contracts remain unchanged.

### 2.2 Workspace and authentication state review

- `WorkspaceProvider` is the owner of the authenticated user, bootstrap payload, initial loading state, and workspace bootstrap error. `WorkspaceFrame` owns presentation-only profile modal state and the notification badge count; this separation is reasonable.
- The workspace bootstrap deliberately checks `/api/auth/me` first so a temporary-password account is redirected to the password-change flow before loading role-specific workspace data. It then requests `/api/bootstrap`; the backend compatibility endpoint applies role-aware projections using the authenticated actor. Keep this sequence until the backend exposes an equivalent single request contract that preserves the forced-password-change gate.
- `WorkspaceFrame` blocks workspace children while the user role does not match the URL, then redirects to the correct panel. This avoids briefly rendering owner pages to barber accounts (and vice versa); retain this guard.
- Found inconsistent session handling in the login page: every `/api/auth/me` failure previously deleted the token, including transient network failures. Updated it so only HTTP 401 clears the token; temporary failures retain the session and display a recoverable error. Added an effect cleanup guard to prevent updates after unmount.
- `refresh` and `setData` are exposed by the provider but no verified consumers were found in the reviewed feature components. Do not remove them until repository-wide usage is confirmed; the next cleanup can narrow this context API safely.
- No change was made to API authorization, password-change behavior, role routing, or bootstrap response shape.

### 2.3 Feature component boundaries
- Split the combined `ManagementPages.tsx` module into `FeedbackInbox.tsx`, `AuditLogPage.tsx`, and `FinancePage.tsx`. The old module remains as a compatibility barrel so route imports do not need to change in the same commit.
- Kept `VisitEditor` cohesive for now: customer selection, branch/barber selection, catalog resolution, and visit correction payloads are coupled by the workflow. A mechanical split would add prop plumbing without a clear ownership improvement.
- `CatalogManagementPage` already has a distinct local `Field` control and separate organization/branch draft types; no additional extraction is justified yet.

### 2.3 Feature component boundaries

- Extracted debounced customer lookup from `VisitEditor` into `hooks/useCustomerSearch.ts`.
- The hook owns the debounce timer, request cancellation guard, current-query result, loading state, and search error. The editor retains customer selection and visit-form state.
- This is a focused boundary: it removes request lifecycle details from the large form without moving pricing, visit payload construction, or server-authoritative validation out of the editor/backend contract.
- Catalog management was reviewed; its field control is currently local to one screen, so it was not promoted into a shared component without a second real consumer.

### 2.4 Consistent async UI patterns
- Added `hooks/useApiResource.ts` for the repeated read-only request lifecycle (data, loading, error, and stale-response cleanup).
- Adopted it in feedback inbox, audit log, and barber notifications. Mutation-heavy catalog and visit flows remain local because their saving state and post-save refresh behavior are feature-specific.

## Proposed sequence

### 2.1 Shared API client
- Reformat and document request/error handling.
- Preserve token injection, relative API paths, no-store behavior, and existing error messages/status semantics.
- Review non-JSON and empty responses before changing parsing behavior.

### 2.2 Workspace/auth state
- Trace provider, guard, login, and sign-out flows.
- Clarify bootstrap refresh and notification ownership.
- Fix only demonstrated lifecycle or state consistency issues.

### 2.3 Feature component boundaries
- Review visit editor and catalog management for cohesive extraction opportunities.
- Extract reusable form controls/hooks only when they reduce duplication and keep domain behavior visible.
- Keep owner and barber workflows unchanged.

### 2.4 Consistent async UI patterns
- Evaluate repeated loading/error effects in management pages.
- Introduce a small shared hook only if it materially simplifies multiple screens.

### 2.4 Consistent async UI patterns

- Confirmed `hooks/useApiResource.ts` is already shared by FeedbackInbox, AuditLogPage, and NotificationsPage; no second generic resource hook is justified for these identical read-only request lifecycles.
- CustomerDirectory's review lookup is interaction-driven and keyed to the selected customer, so it remains local rather than being forced into the generic resource hook.
- VisitEditor customer search now uses the dedicated `useCustomerSearch` hook, since its debounce, query-keyed result, and cancellation behavior are specific to typeahead search.
- No additional abstraction was introduced in this pass; avoid creating a generic hook that hides feature-specific refresh or mutation semantics.

### 2.5 Dead-code and dependency review
- Trace imports, routes, deployment roots, and Vercel configuration before deleting files or packages.
- Keep legacy frontend assets until their usage is conclusively ruled out.

### 2.5 Dead-code, dependency, and deployment review
- The Next.js app is deployed as a separate Vercel project according to its README (`salon-pulse-next`), and its frontend requests are proxied to the FastAPI origin.
- The repository-level Vercel configuration still points at the Python serverless entrypoint. FastAPI's `/` route serves `frontend/index.html`, and `/static` serves the legacy `frontend/` assets. The root README and backend deployment therefore still describe/use the legacy static UI.
- Conclusion: the static frontend is **not dead code** based on the current deployment wiring. Do not delete `frontend/index.html`, `frontend/app.js`, `frontend/styles.css`, or the static-serving backend routes as part of this phase.
- The Next.js package currently has a compact dependency set; no package removal is justified from the inspected manifest. Keep the lockfile and installed versions aligned.
- No speculative dependency upgrades or deployment-root changes were made.

### 2.5 Dead-code and dependency review

- Confirmed the legacy `frontend/index.html`, `frontend/app.js`, and `frontend/styles.css` are still served by FastAPI: `backend/app/common/system/route.py` returns the legacy index at `/`, and `backend/app/main.py` mounts the directory at `/static`.
- `vercel.json` includes `frontend/**` in the Python serverless function bundle, so removing those files would break the FastAPI root fallback/static assets even though the separate `salon-pulse-next` project is the production UI.
- Updated the root README to distinguish the Next.js production frontend from the retained legacy fallback. No legacy assets were deleted.
- Reviewed frontend dependencies against configuration: `@tailwindcss/postcss` is used by PostCSS config, `@tailwindcss/turbopack` by `next.config.ts`, Next/React are application runtime dependencies, and ESLint/TypeScript/Tailwind packages are used by tooling/config. No safe dependency removal was identified.
- No dead-code deletion or dependency pruning is justified by the current evidence. Revisit the legacy fallback only after the FastAPI root route and deployment contract are intentionally migrated.

## Validation checklist

- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Verify login, forced password change, sign-out, and role redirects.
- [ ] Verify owner and barber bootstrap/navigation.
- [ ] Verify branch-specific catalog values and visit totals remain server-authoritative.
- [ ] Review final diff for accidental API/route/UI contract changes.

This document is an initial code-structure audit, not a claim that runtime workflows have been manually tested.
