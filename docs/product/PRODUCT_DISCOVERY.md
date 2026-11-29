# Product Discovery

Status: draft for owner review - Stage 0.
Owns: the problem, the users, the personas, the capability map, product boundaries,
assumptions and critical unknowns.
Does **not** own: requirement IDs (`docs/REQUIREMENTS.md`), scope rationale
(`docs/SCOPE_AND_MVP.md`), the question register (`docs/OPEN_QUESTIONS.md`).
This document references those rather than repeating them.

---

## 1. Problem statement

### The situation

Before committing money, a traveller has to answer three questions:

1. Which train actually runs on my date, from my station to my destination?
2. Is a specific seat available *right now*, and can my group sit together?
3. Once I pay, is the seat certainly mine?

At a counter, the same three questions arrive from a walk-in passenger who has no
account and no time to create one.

### Problem statement

> Passengers and counter staff cannot reliably confirm, in one transaction, that a
> specific set of seats is available and secured. Uncertainty at the moment of payment
> is the core failure: the user either abandons the booking or pays without confidence.

### How might we

> How might we let one passenger - or a clerk on behalf of a family - secure specific
> seats under a single reference, with no possibility of paying for a seat that is not
> there?

### What we are not claiming

We are not asserting market statistics about Bangladesh Railway, its load factors, or
its failure rates. The problem above is a **design premise**, not research evidence.
Any market claim must be sourced before it appears in user-facing material.

---

## 2. Target users

| Tier | Group | Why they matter |
|---|---|---|
| Primary | Passengers booking for themselves | The product exists for them |
| Secondary | Counter operators | They serve passengers the online flow cannot |
| Tertiary | Platform admins | They keep access and oversight sane |

**Not served in the MVP:** travel agents, corporate accounts, group charter organisers,
and international bookings.

---

## 3. Personas

> These are **hypotheses** derived from the owner's brief. No user interviews have been
> conducted. Treat them as design targets to validate, not as findings.

### P1 - Rafi, the price-sensitive student

- **Context:** 22, undergraduate, travels home most months on a student budget, books on
  a phone.
- **Goals:** find the cheapest class that still gets him there; choose a seat; finish fast.
- **Pains:** not knowing whether "available" is real; losing progress mid-flow; unclear
  confirmation.
- **Needs:** fast search, honest availability, one unambiguous confirmation.
- **Success looks like:** booked in under five minutes, no support contact.

### P2 - Nusrat, the family organiser

- **Context:** 36, travelling with a spouse and two children; books for the whole group.
- **Goals:** four seats together, one payment, one reference she can show at the station.
- **Pains:** seats split across coaches; repeating the transaction per person; not knowing
  whether children count as separate passengers.
- **Needs:** group booking under one reference, a seat map that shows what is adjacent,
  a single confirmation she can present.
- **Success looks like:** all four seats confirmed in one transaction, together.

### P3 - Karim, the counter clerk (operator)

- **Context:** 45, station counter, serves a queue of walk-ins, many without accounts.
- **Goals:** serve each passenger quickly and correctly; book for people who cannot or
  will not register.
- **Pains:** slow lookup; no clear view of what is actually free; being blamed for an
  error he cannot trace.
- **Needs:** fast search, guest capture with name and contact, seat map, a record of what
  he issued.
- **Success looks like:** a correct ticket in under two minutes, attributable to him.

### P4 - The platform admin (light persona)

- **Context:** small team, not a full operations department.
- **Goals:** control who has operator rights; see what is happening platform-wide.
- **Pains:** an operator account left active after someone leaves.
- **Needs:** user and role management, oversight of bookings.
- **Success looks like:** access is correct without engineering involvement.

---

## 4. Core product capabilities

Capabilities describe *outcomes*, not screens. Requirement IDs live in
`docs/REQUIREMENTS.md`.

| Capability | Outcome for the user | Requirements |
|---|---|---|
| Find a train | Answers "what runs on my date, from A to B" | FR-SRCH |
| Trust the availability | Knows what can genuinely be booked now | FR-INV |
| Choose where to sit | Gets the seats the group wants, together | FR-BOOK-2 |
| Book as a group | One reference covers the whole party | FR-BOOK-1, FR-BOOK-3 |
| Pay without risk | Never charged for a seat that is not secured | FR-PAY |
| Hold proof of travel | A ticket to show, and a copy by email | FR-TKT, FR-NTF |
| Serve walk-ins | Counter booking without forcing registration | FR-OPR-2 |
| Run the platform | Roles and oversight stay correct | FR-ACC-4, FR-ADM |

**The capability that differentiates this product is "pay without risk."** Everything
else is table stakes for a booking system; the lock-then-pay guarantee is the promise the
personas above actually need.

---

## 5. Product boundaries and MVP

### MVP in one sentence

One complete, trustworthy journey: **search a route and date, choose seats for a group,
pay, and receive one confirmed ticket** - plus the counter path for passengers without
accounts.

### Definition of success

A stakeholder or partner seeing the product for the first time can complete the journey
unaided and conclude the service is credible and buildable. That is the bar - not live
bookings, not revenue.

### The journey we optimise

Search -> compare trains and classes -> pick seats -> lock -> pay -> one ticket, one
reference, one email.

If any step in that sentence is unreliable, the MVP has failed, regardless of how many
secondary features exist.

### Explicitly not now

Cancellation, refunds, wishlist, quotas, round trips, real payment gateways, guest
self-service checkout. Rationale and consequences are in `docs/SCOPE_AND_MVP.md` - not
repeated here.

### Boundary test for new ideas

An idea belongs in the MVP only if it makes the single journey above more trustworthy or
more complete. Everything else is post-MVP by default.

---

## 6. Assumptions

Each is falsifiable. If one proves wrong, the stated impact follows.

| ID | Assumption | If wrong |
|---|---|---|
| A-1 | A curated subset of major stations is enough to demonstrate the product | Station dataset work grows; search quality becomes a project in itself |
| A-2 | Passengers will create an account to book | Guest self-service checkout must move into scope |
| A-3 | Simulated payment is acceptable for the product's purpose | A real gateway, credentials and failure handling enter scope |
| A-4 | Group bookings are common enough to justify the complexity | Group model could be simplified to one passenger per booking |
| A-5 | Operators will enter train and class data manually | Seeding or import tooling becomes necessary |
| A-6 | English-only UI is acceptable for the target user | Bilingual UI and content work enter scope |
| A-7 | A short lock (minutes) is enough to complete payment | Lock duration and abandonment behaviour need rework |
| A-8 | The four personas are representative | Capability priorities may shift; discovery must be redone with real users |
| A-9 | Straight-line distance between stations is an acceptable stand-in for rail distance | Fares look wrong on curving routes; a track-distance source becomes necessary |

---

## 7. Constraints

Constraints are given, not chosen.

- **C-1** Small team; scope must stay simple to medium.
- **C-2** Deployment target is Vercel.
- **C-3** No real payment integration in the MVP.
- **C-4** No cancellation or refunds in the MVP.
- **C-5** Maximum 100 seats per class per train.
- **C-6** No quota categories.
- **C-7** Must never claim affiliation with Bangladesh Railway.
- **C-8** Real station names and geography; simplified class list.

---

## 8. Critical unknowns

All critical unknowns are resolved. None remain blocking.

| ID | Resolution |
|---|---|
| Q-15 | Real service concept, for real travellers |
| Q-18 | Concept demonstration only; never takes real money |
| Q-01 | Economy (capacity), Standard and Premium (seat-level) |
| Q-02 | Distance-based fares: base plus per-km rate per class |
| Q-08 | Name, phone and email; no national ID |
| Q-05 | Two to three real corridors, roughly 15-25 stations |

Secondary unknowns (Q-03, Q-04, Q-06, Q-07, Q-09 to Q-14, Q-19) are tracked in
`docs/OPEN_QUESTIONS.md` and do not block Stage 1.

---

## 9. Deliberately not decided here

No technology stack, no data model, no API design, no hosting topology beyond the given
Vercel constraint. Those belong to Stages 1 and 2 and require separate approval.
