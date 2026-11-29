# Scope and MVP

## In scope

- Passenger accounts, sign in, password reset.
- Search by origin, destination, and date; one-way only.
- Train, route, class, and fare management by the operator.
- Two inventory strategies: seat-level and capacity-level.
- Group bookings under one reference.
- Seat selection for seat-level classes.
- Simulated payment with a short lock during the attempt.
- Tickets and confirmation email.
- Operator counter booking for accounts and guest records.
- Admin user management and oversight.
- Deployment to Vercel.

## Out of scope

| Excluded | Reason | Revisit |
|---|---|---|
| Cancellation | Not required for the MVP | Post-MVP |
| Refunds | Follows from no cancellation | Post-MVP |
| Wishlist | Not core to booking | Post-MVP |
| Quotas (student, women, and similar) | Simplified rules agreed | Post-MVP |
| Round trips | One-way keeps search simple | Post-MVP |
| Real payment gateway | Simulated everywhere agreed | Post-MVP |
| Guest self-service checkout | Passengers use accounts | Post-MVP |
| Seat maps for capacity classes | No seat numbers by definition | Never |

## Accepted simplifications

Each item is a deliberate trade, not an oversight.

1. **No cancellation or refund.** Once confirmed, seats never return to inventory.
   *Consequence:* availability only decreases; no release-after-sale path is built or tested.
2. **Simulated payments.** No PCI scope, no webhooks, no merchant account.
   *Consequence:* the payment boundary must stay isolated so a real gateway can replace it.
3. **Max 100 seats per class per train.** Keeps seat maps and capacity arithmetic trivial.
   *Consequence:* trains are not representative of real sizes.
4. **Short approved class list, no quotas.** *Consequence:* less authentic than BR; the
   product must not claim to mirror BR's real taxonomy.
5. **One-way search.** *Consequence:* no return-journey linking or pricing.
6. **Guest records exist only via the operator.** *Consequence:* guests cannot see their
   bookings online.
7. **No per-passenger ticket limit.** *Consequence:* one account could book out a train;
   accepted for the MVP.
8. **Two to three corridors, not a national network.** *Consequence:* pairs outside the
   chosen corridors return no results; coverage is intentionally partial.
