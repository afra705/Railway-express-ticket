# Development Roadmap

Stages are sequential. Each ends with an explicit approval gate. No stage starts early,
and no stage may skip its exit criteria.

| Stage | Deliverable | Exit criteria |
|---|---|---|
| 0 Discovery | This documentation set | Owner approves all seven documents |
| 1 Architecture and stack | System context, stack decision records, deployment topology, payment boundary | Stack chosen with written rationale; owner approves |
| 2 Domain and data model | Entities, relationships, invariants, availability strategies, schedule representation | Every Q-01..Q-05, Q-08 closed; model reviewed and approved |
| 3 API and contracts | Endpoint list, request/response shapes, auth and role matrix, error model | Contracts reviewed; Q-06, Q-07, Q-09..Q-11, Q-14 closed |
| 4 Implementation | Vertical slices in the order below | Each slice passes its acceptance checks |
| 5 Hardening | Concurrency tests, failure injection, security review, accessibility pass | No known double-sell path; critical flows covered |
| 6 Deployment | Vercel deployment, environment configuration, seed data, runbook | Public environment verified end to end |

## Stage 4 slice order

Each slice is independently reviewable and leaves the system runnable.

1. Accounts and roles.
2. Stations, routes, trains, classes, fares (operator setup).
3. Search and availability.
4. Seat map and capacity selection.
5. Booking with lock and atomic allocation.
6. Simulated payment and ticket issuance.
7. Operator counter booking (account and guest).
8. Admin user management.
9. Email notifications.

## Approval protocol

- The owner approves or rejects each stage in writing.
- A rejection returns to the current stage; it does not open a new one.
- Scope changes are recorded in `docs/SCOPE_AND_MVP.md` before implementation.
- New unknowns discovered mid-stage go to `docs/OPEN_QUESTIONS.md`, not into code.
