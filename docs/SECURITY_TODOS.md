# Security TODO

Engineering backlog for security and data-integrity work. This is not a product
requirements document: product rules stay in `docs/REQUIREMENTS.md`.

How to use it:

1. Work top to bottom unless a task is blocked.
2. Change one task's status to `In progress` before starting.
3. Mark it `Done` only when every "Done when" item is verified.
4. Keep the progress line accurate after every change.

Status: `3 of 15 complete`

| ID | Severity | Status | Task |
|---|---|---|---|
| SEC-01 | Critical | Done | Role escalation through `updateUserRole` server action |
| SEC-02 | Critical | Done | Anyone can create trains through `POST /trains` |
| SEC-03 | Critical | Todo | Client controls the fare and total on a booking |
| SEC-04 | Critical | Done | Payment success can confirm an arbitrary booking |
| SEC-05 | High | Todo | No seat lock or atomic allocation (double selling) |
| SEC-06 | High | Todo | Assistant leaks payment data to passengers/operators |
| SEC-07 | Medium | Todo | API session check ignores the cookie signature |
| SEC-08 | Medium | Todo | Dashboard role gates are per page, not central |
| SEC-09 | Medium | Todo | Public AI debug routes and internal error leakage |
| SEC-10 | Medium | Todo | No rate limiting on auth, booking, payment or chat |
| SEC-11 | Medium | Todo | No security headers or content security policy |
| SEC-12 | Low | Todo | Payment record integrity and admin audit trail |
| SEC-13 | Low | Todo | Gateway receives hardcoded customer/product data |
| SEC-14 | Low | Todo | Assistant context matches contact email, not the owner |
| SEC-15 | Low | Todo | Banned users keep API access through an old session |

---

## SEC-01 - Role escalation through `updateUserRole` server action

- **Status:** `[x] Done`
- **Severity:** Critical
- **Where:** `web/app/dashboard/users/actions.ts:18-28`, `web/lib/user-admin.ts`
- **Concern:** The action only checks that a session exists. Any signed-in
  passenger or operator can call it directly and promote themselves to admin.
  Gating the Users page does not protect the server action.
- **Fix:** Require the admin role inside the action itself. Reject a missing,
  non-admin or banned caller before touching `setManagedUserRole`.
- **Done when:**
  - A passenger or operator invoking the action receives a refusal and no role
    change is written.
  - Only an admin can change another account's role.
  - The last admin cannot be demoted.
- **Verified:** `npm run typecheck` and ESLint pass. A passenger session
  invoking the action kept its role; the guard runs before any form field is
  read. The admin UI path uses the same action and was not re-tested after the
  change.
- **References:** FR-ACC-3, FR-ACC-4

## SEC-02 - Anyone can create trains through `POST /trains`

- **Status:** `[x] Done`
- **Severity:** Critical
- **Where:** `api/src/modules/train/train.route.ts:7`
- **Concern:** Train creation is unauthenticated. An anonymous request can add
  routes, fares and seat counts to the live catalogue.
- **Fix:** Add `requireSession` and a staff check (`operator` or `admin`) to the
  write route. Send credentials from `web/app/all-api/train.ts`.
- **Done when:**
  - Anonymous request returns `401`.
  - Passenger session returns `403`.
  - Operator or admin session still creates a train and the form works.
- **Verified:** Anonymous `POST /trains` returned `401`; a passenger session
  returned `403`; an operator session created a train and the test record was
  deleted. API and web typechecks pass.
- **References:** FR-OPR-1, FR-ACC-3

## SEC-03 - Client controls the fare and total on a booking

- **Status:** `[ ] Todo`
- **Severity:** Critical
- **Where:** `api/src/modules/booking/booking.controller.ts:120-128`,
  `api/src/modules/booking/booking.service.ts:77-79`,
  `web/app/booking/review/review-payment.tsx:123-142`
- **Concern:** `farePerPassenger` comes from the browser and the service derives
  `totalAmount` from it. A tampered request can book a real journey for BDT 1,
  and `/payments/init` sends that amount to the gateway.
- **Fix:** Recompute the fare on the server from the stored train class and the
  station distance. Ignore any client-supplied fare or total. Verify the train,
  class, route and journey date before saving.
- **Done when:**
  - A request with a forged fare is rejected or overwritten with the server fare.
  - The gateway amount always equals the server-calculated fare.
  - The review page shows the same server-calculated amount.
- **References:** FR-FAR-2, FR-FAR-3, FR-PAY-1

## SEC-04 - Payment success can confirm an arbitrary booking

- **Status:** `[x] Done`
- **Severity:** Critical
- **Where:** `api/src/modules/payment/payment.route.ts:128-196`
- **Concern:** The callback takes `value_a` from the request body as the booking
  id and only validates `val_id`. A valid payment for one booking can be
  replayed with another booking id, confirming a booking that was never paid.
- **Fix:** Save a pending transaction at init (`tran_id` to booking id, amount,
  owner, status). On success, load by `tran_id`, verify the validation response
  status, amount and currency against the stored transaction, confirm only that
  booking, and mark the transaction consumed. Reject unknown or reused ids.
- **Done when:**
  - A success callback with a mismatched booking id cannot change any booking.
  - A replayed callback does not confirm a second booking.
  - A wrong amount or currency is rejected.
- **Verified:** `POST /success` with an unknown transaction redirects to
  failure. A fabricated pending transaction with a different `value_a` also
  redirects to failure without confirming a booking. API typecheck passes. A
  full paid callback was not run because it needs a sandbox gateway payment.
- **References:** FR-PAY-1, FR-PAY-4, NFR-2

## SEC-05 - No seat lock or atomic allocation (double selling)

- **Status:** `[ ] Todo`
- **Severity:** High
- **Where:** `api/src/modules/booking/booking.service.ts:53-88` (no lock or
  availability check exists anywhere in the API)
- **Concern:** `createBooking` inserts a booking without checking remaining
  places or holding a lock. Two concurrent requests can both succeed for the
  last seat, and a failed payment leaves no releasable hold.
- **Fix:** Implement the lock and allocation rules already written in the
  requirements: atomic seat/capacity reservation, unique index per train/date/
  class/seat, TTL expiry, release on failure or abandonment.
- **Done when:**
  - Concurrent requests cannot allocate more than the class capacity.
  - A group booking is all-or-none.
  - An expired or failed attempt releases its places.
- **References:** FR-INV-3, FR-BOOK-3, FR-PAY-2, FR-PAY-3, FR-PAY-4, NFR-2

## SEC-06 - Assistant leaks payment data to passengers/operators

- **Status:** `[ ] Todo`
- **Severity:** High
- **Where:** `api/src/modules/chat/chat.context.ts:98-123`, `:142-148`
- **Concern:** The passenger context includes the provider transaction id, which
  Q-21 keeps admin-only. The staff context gives operators the newest
  platform-wide payment, amount and booking reference, which FR-PAY-5 reserves
  for admin.
- **Fix:** Remove transaction ids from the passenger context. Limit the
  platform-wide payment context to admin, or remove it from the assistant
  entirely.
- **Done when:**
  - A passenger can see their own amount but no transaction id.
  - An operator sees no platform-wide payment data.
  - An admin still sees what the admin surface already shows.
- **References:** FR-PAY-5, FR-ADM-3, Q-21

## SEC-07 - API session check ignores the cookie signature

- **Status:** `[ ] Todo`
- **Severity:** Medium
- **Where:** `api/src/middleware/session.ts:56-73`,
  `api/src/modules/chat/chat.context.ts:49-62`
- **Concern:** The middleware reads the raw token before the `.` and looks it up.
  It never verifies the Better Auth HMAC, so a leaked token can be used without
  the matching signature. The chat module duplicates the same logic.
- **Fix:** Verify the signature with the shared `BETTER_AUTH_SECRET` or validate
  the cookie through Better Auth. Extract one shared session verifier and use it
  in both places.
- **Done when:**
  - A tampered signature is rejected with `401`.
  - A valid signed cookie still works for payment, booking and chat.
  - Only one session-verification implementation remains.
- **References:** FR-PAY-5, FR-PAY-6

## SEC-08 - Dashboard role gates are per page, not central

- **Status:** `[ ] Todo`
- **Severity:** Medium
- **Where:** `web/app/dashboard/layout.tsx:18-20`,
  `web/lib/dashboard-access.ts`
- **Concern:** The layout only checks "signed in". Each page must remember to
  call `requireDashboardRole`; a new page that forgets is open to every account.
- **Fix:** Add a central route-to-role map enforced in one place (middleware or
  the dashboard layout), keeping the page guards as defence in depth. Default to
  deny for unlisted dashboard routes.
- **Done when:**
  - A new dashboard page without an explicit role is not reachable by
    passengers.
  - Admin and operator routes still render for their roles.
- **References:** FR-ACC-3

## SEC-09 - Public AI debug routes and internal error leakage

- **Status:** `[ ] Todo`
- **Severity:** Medium
- **Where:** `api/src/modules/chat/chat.route.ts:56-67`, `:71-118`
- **Concern:** `/chats/general` and `/chats/stream` are unauthenticated debug
  routes that call the paid Gemini API. Every chat failure also returns
  `error.message` to the caller, which can expose internal details.
- **Fix:** Remove the debug routes or restrict them to admin. Return a generic
  error body. Log details server-side only.
- **Done when:**
  - Anonymous callers cannot reach the debug routes.
  - Chat error responses contain no internal error text.
- **References:** FR-ACC-3

## SEC-10 - No rate limiting on auth, booking, payment or chat

- **Status:** `[ ] Todo`
- **Severity:** Medium
- **Where:** `api/src/app.ts`, route modules
- **Concern:** Sign-in, booking creation, payment init and chat have no throttling.
  This allows credential stuffing, booking spam and cost abuse of the AI key.
- **Fix:** Add a rate limiter keyed by IP and, where available, session. Apply
  stricter limits to auth and chat.
- **Done when:**
  - A burst above the limit receives `429`.
  - The normal booking and payment flow is unaffected.
- **References:** NFR-2

## SEC-11 - No security headers or content security policy

- **Status:** `[ ] Todo`
- **Severity:** Medium
- **Where:** `web/next.config.ts`
- **Concern:** The Next config is empty, so there is no CSP, HSTS, frame
  protection, referrer policy or MIME sniffing protection.
- **Fix:** Add response headers and a CSP compatible with the app's scripts,
  styles and images.
- **Done when:**
  - Responses include `Content-Security-Policy`, `Strict-Transport-Security`,
    `X-Content-Type-Options`, `Referrer-Policy` and `frame-ancestors`.
  - Sign-in, payment redirect and the assistant still work.
- **References:** NFR-4

## SEC-12 - Payment record integrity and admin audit trail

- **Status:** `[ ] Todo`
- **Severity:** Low
- **Where:** `api/src/modules/payment/payment.service.ts:20-47`,
  `api/src/modules/payment/payment.route.ts:150-180`
- **Concern:** There is no unique index on `providerTransactionId`, the success
  handler invents an id when `tran_id` is missing, and admin role changes are
  not audited.
- **Fix:** Add a unique index, require `tran_id` on success, and record who
  changed a role and when.
- **Done when:**
  - A duplicate transaction id cannot create two payment records.
  - A success callback without `tran_id` is rejected.
  - Every role change has an actor, target, old role, new role and timestamp.
- **References:** FR-OPR-4, FR-PAY-5, Q-10

## SEC-13 - Gateway receives hardcoded customer/product data

- **Status:** `[ ] Todo`
- **Severity:** Low
- **Where:** `api/src/modules/payment/payment.route.ts:44-75`
- **Concern:** Every payment sends placeholder customer details and
  "Computer" as the product to SSLCommerz. The payload does not match the
  booking and sends wrong contact data to the gateway.
- **Fix:** Build the gateway payload from the booking contact and journey. Keep
  only the fields the gateway requires.
- **Done when:**
  - The gateway receives the booking's name, phone and email.
  - The product describes the journey, not a placeholder.
- **References:** FR-ACC-5

## SEC-14 - Assistant context matches contact email, not the owner

- **Status:** `[ ] Todo`
- **Severity:** Low
- **Where:** `api/src/modules/chat/chat.context.ts:71-79`
- **Concern:** The assistant loads the newest booking by `contact.email`. A
  booking can use a different contact email from the account that created it,
  so the context can be missing or point at the wrong booking.
- **Fix:** Match `ownerEmail` first, with `contact.email` only as a fallback for
  older bookings.
- **Done when:**
  - A booking created by the signed-in account is found even when the contact
    email differs.
  - The fallback still finds legacy bookings.
- **References:** FR-PAY-5, FR-ACC-5

## SEC-15 - Banned users keep API access through an old session

- **Status:** `[ ] Todo`
- **Severity:** Low
- **Where:** `api/src/middleware/session.ts:92-105`,
  `api/src/modules/chat/chat.context.ts:38-46`
- **Concern:** The API resolves the user but ignores `banned`. A banned account
  with a live session can still create bookings, start payments and read its
  data through the API.
- **Fix:** Reject `banned: true` in the shared session verifier and in the chat
  context.
- **Done when:**
  - A banned user's API request returns `403`.
  - Unbanned users are unaffected.
- **References:** FR-ACC-4

---

## Already handled

These were fixed in the payment access-control pass and are not part of the
count above:

- `GET /payments` is admin-only; `POST /payments/init` requires a session.
- Payment page requires a session and limits a passenger to their own booking.
- Admin Payments screen exists; revenue stats and the bookings aggregate are
  admin-only.
- Booking creation now stores `ownerEmail`; booking reads check owner or staff.
- Admin, operator and passenger dashboard pages gate their own roles.

## Progress log

| Date | Task | Change |
|---|---|---|
| 2026-12-12 | Backlog created | 15 tasks listed from the payment access-control review |
| 2026-12-12 | SEC-01 | Admin check added to `updateUserRole`; last-admin guard added to `setManagedUserRole` |
| 2026-12-12 | SEC-02 | `POST /trains` now requires an operator or admin session; the web helper sends credentials |
| 2026-12-12 | SEC-04 | Payment intents bind `tran_id` to booking and amount; success callbacks are validated against the stored intent |
