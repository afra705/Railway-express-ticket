# Open Questions

Unresolved decisions. Each must be closed by the owner before the stage that depends on it.
Do not answer these by guessing in code.

| ID | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q-03 | How are schedules represented: recurring daily trains with dated departures, or explicit dated trips? | Stage 2 | Daily schedule; bookings are date-specific |
| Q-04 | How far ahead can a passenger book, and is there a same-day cutoff? | Stage 3 | 30 days ahead, no same-day cutoff |
| Q-06 | What is the ticket artifact: on-screen reference only, downloadable PDF, or QR code? | Stage 3 | On-screen reference plus printable page |
| Q-07 | What is the seat-lock duration? | Stage 3 | 3 minutes |
| Q-09 | What can admin do beyond user management? | Stage 3 | View all bookings; no booking powers |
| Q-10 | What operator actions are audited, and for how long? | Stage 3 | Booking creation and train/class changes, retained indefinitely |
| Q-11 | Does search need filters (train type, departure window, class)? | Stage 3 | Class filter only |
| Q-12 | Can a guest booking later be claimed by an account? | Post-MVP | Out of scope |
| Q-13 | Which email provider and sending domain? | Stage 4 | Deferred until stack selection |
| Q-14 | Is the interface English-only or bilingual (English/Bangla)? | Stage 3 | English only |
| Q-16 | Is there a deadline or launch target? | Stage 4 | None |
| Q-17 | How will success be measured after launch? | Post-MVP | Deferred |
| Q-19 | Is there a minimum fare or a rounding rule? | Stage 2 | Round to the nearest taka; no minimum |
| Q-20 | Do unpaid bookings expire or get cleaned up, and after how long? | Stage 4 (booking/payment) | Unpaid bookings are kept indefinitely; no cleanup job |

## Closed

- **Payment failure after seats are gone** - resolved: seats are locked for the duration of
  the payment attempt; payment never starts without a lock (FR-PAY-2, FR-PAY-3).
- **Per-passenger ticket limit** - resolved: none (FR-BOOK-4).
- **Cancellation and refunds** - resolved: out of scope for the MVP.
- **Product purpose (Q-15)** - resolved: a real service concept for real travellers.
- **Path to real users (Q-18)** - resolved: concept demonstration only; the product will
  never take real money, so simulated payment stays and no commercial agreement is needed
  for the MVP.
- **Class list (Q-01)** - resolved: Economy (capacity-level), Standard (seat-level),
  Premium (seat-level).
- **Fare model (Q-02)** - resolved: distance-based; the operator sets a base fare and a
  per-km rate per class.
- **Passenger identity (Q-08)** - resolved: name, phone and email; no national ID.
- **Payment information boundary (Q-21)** - resolved: payment records are admin-only; a
  passenger still sees the amount paid on their own booking, ticket and confirmation.
- **Station dataset (Q-05)** - resolved: two to three real corridors, roughly 15-25
  stations, verified against official sources.
