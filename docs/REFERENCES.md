# References

Official sources only. Third-party aggregators and blogs are not authoritative and must
not be used to settle a business rule.

## Official sources

| Source | URL | Use | Status |
|---|---|---|---|
| Bangladesh Railway (official site) | https://railway.gov.bd | Station names, network geography, official notices | Verified official |
| Bangladesh Railway e-ticket portal | https://eticket.railway.gov.bd | Public booking flow reference, station list, schedules | Verified official |
| Rail Sheba (official app listing) | https://play.google.com/store/apps/details?id=com.shohoz.dtrainpwa | Published by Bangladesh Railway; mobile flow reference | Verified official |

## Explicitly not authoritative

Sites such as `bangladeshrailwaybd.com`, `bdrailwayticket.com`, and
`bangladeshrailwaytickets.com` are commercial or informational aggregators. They may be
read for orientation but never cited as the source of a rule.

## Usage rules

1. Use official sources for **facts**: station names, geography, schedules.
2. Do not import BR's class taxonomy or quota rules wholesale; this project uses a short
   approved class list and no quotas (see `docs/SCOPE_AND_MVP.md`).
3. Record the capture date whenever a fact is taken from a source.
4. If a fact cannot be verified, it goes to `docs/OPEN_QUESTIONS.md` - it is not invented.
5. Never present this project as affiliated with Bangladesh Railway.

## Pending research

- Station dataset: exact list, spelling, and geographic grouping (Q-05).
- Whether any public schedule data is structured enough to seed trains (Q-03).
