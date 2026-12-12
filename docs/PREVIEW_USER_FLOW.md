# Preview User Flow

Status: **preview for owner review**. Not a stage deliverable, not an implementation
authorisation, and not a source of new rules. It exists so the owner can react to the
intended experience before Stage 1.

Owns: the order of screens and the visible states a user passes through.
Does not own: requirements (`docs/REQUIREMENTS.md`), scope and rationale
(`docs/SCOPE_AND_MVP.md`), unresolved decisions (`docs/OPEN_QUESTIONS.md`). Steps cite
requirement IDs instead of restating rules.

Everything marked **[proposed]** is a flow-level choice that is not yet a requirement.
Section 9 lists them; none may be treated as a railway rule.

---

## 1. The journey in one line

Search -> compare trains and classes -> choose seats or a quantity -> review -> lock and
pay -> one confirmed ticket, one reference, one email.

This mirrors the journey named in `docs/product/PRODUCT_DISCOVERY.md` section 5. If any
step here is unreliable, the MVP has failed regardless of what else exists.

---

## 2. Flow at a glance - passenger

```mermaid
flowchart TD
  A["Home: origin, destination, date"] --> B{"Services on this route and date?"}
  B -- none --> B1["No service: keep search filled for editing"]
  B1 --> A
  B -- yes --> C["Compare trains, classes, fares, availability"]
  C --> D{"Class inventory"}
  D -- "seat-level: Standard, Premium" --> E["Seat map: one seat per passenger"]
  D -- "capacity-level: Economy" --> F["Quantity: 1..remaining"]
  E --> G{"Signed in?"}
  F --> G
  G -- no --> G1["Sign in / register / reset"]
  G1 --> H
  G -- yes --> H["Passenger details"]
  H --> I["Review fare and total in BDT"]
  I --> J{"Lock acquired?"}
  J -- no --> J1["Seats just taken: back to results or map"]
  J -- yes --> K["Simulated payment with countdown"]
  K -- success --> L["Confirmed: reference, tickets, email"]
  K -- "fail / abandon / expire" --> M["Lock released, nothing charged"]
  M --> C
  L --> N["My bookings"]
```

---

## 3. Passenger steps

### P1 - Search

- **Sees:** origin station, destination station, travel date. One-way only (FR-SRCH-3).
- **Does:** picks two stations from the approved corridors and a date inside the booking
  window (Q-04; default 30 days ahead).
- **System:** rejects identical origin and destination, then lists services (FR-SRCH-1).
- **Exit states:** no service on that route or date -> explain it plainly and keep the
  search filled so the user can edit one field; no dead end.

### P2 - Compare

- **Sees:** per train, departure and arrival in Asia/Dhaka, duration, and each class with
  its fare in BDT and a number of places left (FR-SRCH-2, NFR-6). Class filter only
  (Q-11 default).
- **Trust rule:** availability is always a number, never the word "available" alone.
  A count the user can compare is the point of the product.
- **Does:** picks one train and one class.
- **Exit states:** a sold-out class is shown but not selectable, with the reason stated.

### P3 - Choose seats or quantity

- **Seat-level (Standard, Premium):** seat map of at most 100 places; already-booked or
  locked seats are visibly unavailable (FR-INV-2, FR-INV-3). The user selects exactly one
  seat per passenger; the map makes adjacency visible for groups.
- **Capacity-level (Economy):** quantity stepper from 1 to the remaining count, no seat
  map at any point (FR-BOOK-2; out of scope "never").
- **All or nothing:** continuing with a set that is no longer free stops the step; the user
  is told which places went and stays in the map (FR-BOOK-3).

### P4 - Passenger details

- **Gate:** an account is required (A-2; guest self-service is out of scope). Sign in,
  register, or reset happens inline and returns the user to the same selection
  (FR-ACC-1, FR-ACC-2).
- **Does:** enters name, phone and email per passenger; the lead passenger is prefilled
  from the account (FR-ACC-5). No national ID is ever requested.
- **Group:** one booking, one reference, one ticket per passenger (FR-BOOK-1,
  FR-TKT-1). Whether a child needs their own ticket is **not decided** - see section 9.

### P5 - Review

- **Sees:** fare breakdown per passenger - class base fare plus per-km rate times the
  straight-line distance (FR-FAR-2, FR-FAR-3) - and the total in BDT, rounded per Q-19.
- **Does:** confirms, or steps back to the map without losing the selection.
- **No lock exists yet at this point** (FR-PAY-2).

### P6 - Lock and pay

- **Gate:** only an active authenticated session can start payment (FR-PAY-6).
- **System:** attempts the lock first. If it cannot be acquired, payment never starts
  (FR-PAY-3) and the user returns to the map or results with a clear message.
- **Sees:** a visible countdown for the hold (Q-07; default 3 minutes) and the simulated
  gateway (FR-PAY-1).
- **Does:** pays, or leaves. Leaving, failing, or letting the countdown expire releases
  the lock and charges nothing (FR-PAY-4).
- **Never:** a payment screen without a lock, or a charge without a confirmed allocation.

### P7 - Confirmation

- **Sees:** booking reference, one ticket per passenger, journey details, total paid, and
  the fact that it was self-service (NFR-5).
- **Artifact:** on-screen reference plus a printable page (Q-06 default). Copy and print
  actions are present.
- **Email:** sent when an address is available (FR-TKT-3, FR-NTF-1). A failed send never
  unconfirms the booking - the reference stays on screen.

### P8 - My bookings

- **Sees:** own bookings with reference, journey and status; opens any ticket
  (FR-TKT-2). Staff can open the same ticket.
- **Does not see:** cancel, refund, or change actions. Their absence is scope
  (SCOPE_AND_MVP), not a missing feature.

---

## 4. States the flow must handle

| Situation | User sees | Must not happen |
|---|---|---|
| No service on route/date | Plain explanation, search still editable | Blank results with no reason |
| Class sold out | Disabled class with count 0 | Selection that fails only at payment |
| Seat taken while choosing | Which places went, map still open | Silent reassignment |
| Lock unavailable | "Just taken" message, back to map | Payment screen opening anyway |
| Payment declined | Reason, retry or abandon | Booking marked confirmed |
| Abandoned or expired hold | Nothing charged, seats released | Stale lock blocking others |
| Email send fails | Reference still shown, resend offered | Booking rolled back |
| Session expires mid-flow | Sign in, then return to the step | Lost booking draft without warning |
| Refresh or double submit on pay | Same single booking | Two bookings or two charges (NFR-2) |
| Back button after confirmation | Confirmation reachable from My bookings | Re-entry into the paid step |

---

## 5. Operator flow

1. **O1 Sign in** with the operator role; the surface is gated by role (FR-ACC-3).
2. **O2 Counter search** - the same search as P1, plus a choice of passenger: an existing
   account or a guest record of name plus contact (FR-OPR-2).
3. **O3 Seat or quantity** - identical inventory rules and seat map as P3; no separate
   operator-only inventory.
4. **O4 Payment** - simulated, at the counter (FR-PAY-1).
5. **O5 Hand over** - the ticket is printed or shown; the booking is attributable to the
   operator who created it (FR-OPR-4, NFR-5).
6. **O6 Look up** a booking by reference or passenger (FR-OPR-3).
7. **O7 Maintain** trains, routes, classes, fares and seat counts, capped at 100 per class
   (FR-OPR-1, FR-INV-2).
- **Guest consequence:** a guest has no online access to the booking (SCOPE_AND_MVP #6);
  the printed ticket is their only artifact, and a guest with no email gets no email.

---

## 6. Admin flow

1. **A1 Sign in** with the admin role (FR-ACC-3).
2. **A2 Users** - list users, change role or status (FR-ACC-4).
3. **A3 Payments** - view validated payment records, read-only (FR-PAY-5, FR-ADM-3).
4. **A4 Oversight** - view all bookings and operational data, read-only (FR-ADM-2, Q-09
   default).
- No booking powers in this preview. Widening admin scope is a Q-09 decision, not a flow
  detail.

---

## 7. What this flow guarantees

- A user never pays without holding a lock on the places being bought (FR-PAY-2/3).
- Allocation is all-or-none, including for groups (FR-BOOK-3).
- One reference per booking, one ticket per passenger (FR-BOOK-1, FR-TKT-1).
- Availability is revalidated at lock, not trusted from the results page (FR-INV-3).
- Every booking records self-service versus operator, and which operator (NFR-5).

## 8. Deliberately absent

Cancellation, refunds, seat changes after confirmation, wishlist, quotas, round trips,
real money, guest self-service checkout, and seat maps for Economy. Each is a scope
decision with a stated consequence in `docs/SCOPE_AND_MVP.md`; this preview does not
reopen them.

---

## 9. Decisions this preview assumes - **[proposed]**

None of these are requirements yet. If the owner accepts one, it belongs in
`docs/REQUIREMENTS.md` or `docs/OPEN_QUESTIONS.md` before Stage 3 - not in code.

| # | Proposed assumption | Why it matters |
|---|---|---|
| 1 | Search and comparison are public; sign-in is required at P4 | Decides whether the first screen has an auth gate |
| 2 | Every traveller, including a child, needs one ticket and one place | Persona P2 explicitly worries about this; it is a fare rule, so it needs the owner |
| 3 | Availability is displayed as a number, not a word | The trust promise in P2 depends on it |
| 4 | A failed confirmation email never blocks or rolls back a booking | Keeps the email path from becoming a booking dependency |
| 5 | Ticket artifact is an on-screen reference plus a printable page | Matches the Q-06 default, no PDF or QR work |
| 6 | Hold countdown is 3 minutes | Matches the Q-07 default; sets the payment screen's timer |
| 7 | Results carry a class filter only | Matches the Q-11 default; no train-type or time-window filters |
| 8 | Interface is English only | Matches the Q-14 default (NFR-4) |
| 9 | Fares round to the nearest taka, no minimum | Matches the Q-19 default |

Already-open questions that visibly change this flow: **Q-03** (does search return dated
trips?), **Q-04** (booking window and same-day cutoff), **Q-06** (ticket artifact),
**Q-07** (hold duration), **Q-11** (filters), **Q-14** (language).

---

## 10. Screen inventory for preview mockups

| Screen | Purpose | Requirements |
|---|---|---|
| Search | Origin, destination, date | FR-SRCH-1, FR-SRCH-3 |
| Results | Trains, classes, fares, counts | FR-SRCH-2 |
| Seat map | Pick one seat per passenger | FR-INV-1, FR-BOOK-2, FR-BOOK-3 |
| Quantity | Places for a capacity class | FR-BOOK-2 |
| Passenger details | Name, phone, email per passenger | FR-ACC-5 |
| Review | Fare breakdown and total | FR-FAR-2, FR-FAR-3 |
| Payment | Countdown and simulated gateway | FR-PAY-1..4 |
| Confirmation | Reference, tickets, print, email | FR-TKT-1, FR-TKT-3 |
| My bookings | Own bookings and tickets | FR-TKT-2 |
| Auth | Sign in, register, reset | FR-ACC-1, FR-ACC-2 |
| Counter search | Operator search and passenger type | FR-OPR-2 |
| Counter booking | Same map, guest or account | FR-OPR-2, FR-OPR-4 |
| Booking lookup | By reference or passenger | FR-OPR-3 |
| Train setup | Routes, classes, fares, seat counts | FR-OPR-1, FR-INV-2 |
| Users | Role and status changes | FR-ACC-4 |
| Payments | Payment records, admin only | FR-PAY-5, FR-ADM-3 |
| Oversight | All bookings, read-only | FR-ADM-2 |
