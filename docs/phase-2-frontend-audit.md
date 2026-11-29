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

### 2.5 Dead-code and dependency review
- Trace imports, routes, deployment roots, and Vercel configuration before deleting files or packages.
- Keep legacy frontend assets until their usage is conclusively ruled out.

## Validation checklist

- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Verify login, forced password change, sign-out, and role redirects.
- [ ] Verify owner and barber bootstrap/navigation.
- [ ] Verify branch-specific catalog values and visit totals remain server-authoritative.
- [ ] Review final diff for accidental API/route/UI contract changes.

This document is an initial code-structure audit, not a claim that runtime workflows have been manually tested.
