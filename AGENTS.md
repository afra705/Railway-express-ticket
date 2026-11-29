# AGENTS.md

Permanent instructions for anyone - human or AI - working in this repository.
These rules override convenience. Read them before changing anything.

## 1. What this project is

Railway Express Ticket: a railway ticket booking system inspired by Bangladesh Railway.

- Domain fidelity: real station names and geography, a short approved list of travel
  classes, no quota categories.
- Primary user: passengers booking for themselves.
- Supporting roles: operator (books on behalf of passengers at a counter) and admin
  (platform and user management).
- Not an official Bangladesh Railway system. No affiliation is implied or claimed.

## 2. Current stage

Stage 0 - Discovery and initialization. No application code exists.
`docs/` is the source of truth. Code follows documentation, never the reverse.

## 3. Non-negotiable rules

1. Do not write application code until Stage 1 (Architecture and stack) is approved.
2. Do not select a technology stack or design the database before their approved stage.
3. Never invent railway business rules. If a rule is not written in
   `docs/REQUIREMENTS.md` or confirmed by the project owner, record it in
   `docs/OPEN_QUESTIONS.md` instead of implementing it.
4. During discovery, ask one clarification question at a time.
5. Do not begin a new stage without explicit owner approval.
6. Keep documentation concise, structured, and free of duplication. Update the owning
   document; never create a second document that repeats it.
7. Keep Confirmed, Assumed, and Unknown separate. An assumption must never silently
   become a requirement.

## 4. Stage gates

0 Discovery -> 1 Architecture and stack -> 2 Domain and data model ->
3 API and contracts -> 4 Implementation -> 5 Hardening -> 6 Deployment

Exit criteria for each stage are defined in `docs/DEVELOPMENT_ROADMAP.md`.

## 5. Documentation map

| File | Owns |
|---|---|
| `docs/PROJECT_OVERVIEW.md` | Purpose, users, core flows, domain vocabulary |
| `docs/REQUIREMENTS.md` | Functional and non-functional requirements |
| `docs/SCOPE_AND_MVP.md` | In/out of scope, accepted simplifications and consequences |
| `docs/OPEN_QUESTIONS.md` | Unresolved decisions and their defaults |
| `docs/DEVELOPMENT_ROADMAP.md` | Stages, deliverables, exit criteria |
| `docs/REFERENCES.md` | Official sources and how they may be used |
| `docs/product/PRODUCT_DISCOVERY.md` | Problem, users, personas, capabilities, boundaries, assumptions |

## 6. Working conventions

- Use requirement IDs (`FR-*`, `NFR-*`) in discussion, commits, and tests.
- Every accepted simplification needs a rationale and a stated consequence.
- Deleting or rewriting an existing document requires owner approval.
- When a decision changes, update the owning document in the same change.
- Prefer editing an existing section over appending a parallel one.
