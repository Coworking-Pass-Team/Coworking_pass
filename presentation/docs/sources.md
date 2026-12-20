# Defense evidence

The speaker supplied the title, institutional affiliation, engineering team, committee names, market framing and proposed roadmap. The review is presented as ready for committee assessment. The Saudi outline, occupancy bars, floor plan and city lights are illustrative.

| Page · click | Claim on the slide | Source and scope |
| --- | --- | --- |
| 1 | Saudi B2B2C workspace platform, Universal Pass, daily / monthly / yearly bookings and timed room sessions | Speaker brief, [PRD](../../docs/PRD.md) and [system requirements](../../docs/SRS.md). |
| 2 · 1–2 | Vendor lock-in, long leases, manual search; idle off-peak capacity and manual bookings | Speaker market framing in the [PRD](../../docs/PRD.md). Qualitative problem statement, not a measured survey. |
| 3 · 1 | Dual model, fair-use Universal Pass, two-hour room sessions, Team Pass and Business Pass | [PRD](../../docs/PRD.md), [subscriptions](../../backend/app/api/subscriptions/route.ts), [booking flow](../../frontend/app/individual/BookingFlow.tsx). |
| 3 · 2 | Atomic wallet charge, idempotency keys, instant wallet refund, live capacity, partner portal and monthly settlement | [Checkout](../../backend/lib/security/checkout.ts), [idempotency](../../backend/lib/security/idempotency.ts), [capacity checks](../../backend/lib/booking/capacity.ts), [payout API](../../backend/app/api/payouts/route.ts). "0 seconds" means the refund is credited to the wallet in the same transaction; bank withdrawal is a separate process. |
| 4 · 1 | Vision 2030 hybrid-work context, launch cities Riyadh, Jeddah, Makkah, Dammam, B2C and B2B segments | Speaker context and [PRD](../../docs/PRD.md). Launch cities are a plan. |
| 4 · 2 | 15% direct-booking commission (100 SAR → 85 SAR to partner), prepaid passes and hour packs, fixed Pass Visit Value per QR-confirmed visit, 5–14 bank days vs instant wallet refund | [Financial model](../../docs/Financial_Model.md). The 15% rate is the model's example rate. Bank refund timing is the speaker's industry estimate. |
| 4 · 3 | SWOT: strengths, weaknesses, opportunities and threats | Strengths trace to the rows above and to CR verification in the [partner SLA](../../docs/Partner_SLA.md) and bilingual UI in the [UI/UX specification](../../docs/UI_UX_Specification.md). Weaknesses, opportunities and threats are the team's qualitative assessment; the loyalty mitigation follows the points rules in the [financial model](../../docs/Financial_Model.md) and [loyalty rules](../../backend/app/api/loyalty-rules/route.ts). |
| 5 · 1–2 | Four-step customer journey with QR ticket and loyalty points; partner CR onboarding, bilingual sections, QR check-in, occupancy and settlement | [Booking flow](../../frontend/app/individual/BookingFlow.tsx), [selection hook](../../frontend/hooks/useBookingSelection.ts), [partner bookings](../../frontend/app/provider/SpaceBookings.tsx), [data model](../../backend/prisma/schema.prisma). |
| 6 · 1–2 | Brand palette from the logo, Tajawal + Geist, hero search capsule, four mobile screens | [Brand identity guide](../../docs/Muttaka_Brand_Identity_Guide_EN.pdf) and live captures in `assets/screens`. |
| 7 | Live deployment, Next.js, TypeScript, Prisma, Neon PostgreSQL, Vercel, Swagger at /api-doc | [Project overview](../../README.md), [frontend dependencies](../../frontend/package.json), [backend dependencies](../../backend/package.json). |
| 8 | Team and affiliation | Supplied by the speaker. |

## Audit index

| ID | Concern | Remediation described to the committee |
| --- | --- | --- |
| F-01 | JWT role forgery | Validate runtime signing policy and limit accepted algorithm. |
| F-02 | Unbacked deposits | Restrict direct funding authority. The report identifies inspection as evidence for this restriction. |
| F-03 | Fake payment and refund chain | Tie settlement to the booking transaction and require a paid wallet record for refund. |
| F-04 | Subscription catalog fallback | Refund only the owner’s actual successful payment. |
| F-05 | Negative amounts | Check monetary inputs before rounding. |
| F-06 | OTP rate limiting | Enforce account cooldown and lockout across requests. |
| F-07 | Subscription IDOR | Check stored ownership and protect purchased fields. |
| F-08 | Stored XSS in JSON-LD | Encode embedded data at the HTML output boundary. |
| F-09 | Partner data over-fetching | Publish an explicit set of public partner fields. |
| F-10 | Silent administrator creation | Public empty reads remain side-effect free. Provision administrators explicitly. |
