# Requirements

Status: draft for approval. IDs are stable; do not renumber.

## Functional requirements

### Accounts and access

- **FR-ACC-1** Register, sign in, and sign out with email and password.
- **FR-ACC-2** Password reset by email.
- **FR-ACC-3** Three roles: passenger, operator, admin. Role determines accessible surfaces.
- **FR-ACC-4** Admin can view users and change their role or status.
- **FR-ACC-5** Passenger identity is name, phone and email. No national ID or other
  sensitive identifier is collected.

### Search

- **FR-SRCH-1** Search by origin station, destination station, and travel date.
- **FR-SRCH-2** Results list trains serving the route with class, fare, and availability.
- **FR-SRCH-3** One-way journeys only in the MVP.

### Fares

- **FR-FAR-1** The operator configures a base fare and a per-km rate for each class.
- **FR-FAR-2** The fare for a journey is the class base fare plus the per-km rate
  multiplied by the distance between origin and destination.
- **FR-FAR-3** Distance is derived from station coordinates; it is a straight-line
  approximation, not track distance (see assumption A-9).

### Inventory

- **FR-INV-1** Each class on a train has its own inventory, using one of two strategies:
  - *seat-level*: individually numbered seats;
  - *capacity-level*: a ticket count with no seat numbers.

> **MVP class list:** Economy (capacity-level), Standard (seat-level), Premium
> (seat-level). Names are neutral placeholders; BR-style names may replace them only
> after verification against official sources.

- **FR-INV-2** The operator sets the seat count per class when configuring a train, up to 100.
- **FR-INV-3** Availability reflects confirmed bookings and active payment locks.

### Booking

- **FR-BOOK-1** One booking has one reference and covers one or more passengers.
- **FR-BOOK-2** Seat-level classes require explicit seat selection; capacity-level classes
  require a quantity.
- **FR-BOOK-3** Allocation for all passengers in a booking is atomic: all seats or none.
- **FR-BOOK-4** A passenger may hold any number of bookings; there is no per-person limit.

### Payment

- **FR-PAY-1** Payment is simulated and can be forced to succeed or fail.
- **FR-PAY-2** Seats are locked only for the duration of the payment attempt.
- **FR-PAY-3** If the lock cannot be acquired, payment does not start.
- **FR-PAY-4** A failed or abandoned payment releases the lock and charges nothing.
- **FR-PAY-5** Payment records (provider, transaction identifiers, amount, status and
  timestamps) are visible only to admin. A passenger may see the amount they paid on their
  own booking, ticket and confirmation; no other user may see another user's payment.
- **FR-PAY-6** Payment can be initiated only from an active authenticated session. Every
  signed-in role qualifies; anonymous visitors cannot start a payment.

### Tickets

- **FR-TKT-1** A confirmed booking produces one ticket per passenger under one reference.
- **FR-TKT-2** Tickets are viewable by the owning passenger and by staff.
- **FR-TKT-3** A confirmation email is sent when an email address is available.

### Operator

- **FR-OPR-1** Create and maintain trains, routes, classes, fares, and seat counts.
- **FR-OPR-2** Book for an existing account or for a guest record (name plus contact).
- **FR-OPR-3** Look up bookings by reference or passenger.
- **FR-OPR-4** Every operator action is attributable to the operator who performed it.

### Admin

- **FR-ADM-1** Manage users and roles (see FR-ACC-4).
- **FR-ADM-2** View platform-wide bookings and operational data.
- **FR-ADM-3** View payment records (FR-PAY-5).

### Notifications

- **FR-NTF-1** Transactional email for booking confirmation, account verification, and
  password reset.

## Non-functional requirements

- **NFR-1** Deployable to Vercel with an external managed data store.
- **NFR-2** No double-selling under concurrent bookings, including group bookings.
- **NFR-3** Scope stays simple to medium; no speculative features.
- **NFR-4** Responsive web UI in English.
- **NFR-5** Every booking records whether it was self-service or operator-created, and by whom.
- **NFR-6** Money is stored and displayed in BDT; times are handled in Asia/Dhaka.

## Constraints

- No cancellation, refunds, or wishlist.
- No real payment integration.
- No quota categories.
- Seat count per class per train is capped at 100.
