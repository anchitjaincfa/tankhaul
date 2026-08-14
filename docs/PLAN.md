# TankHaul review trail and implementation plan

## Recovered source brief

The latest IdeaBrowser email (2026-08-13) proposed **“a moving company for fish tanks.”** Its launch guidance was a city-specific landing page with lead capture, local aquarium-shop referrals, and moving-company referral channels. The previous README expanded that into a multi-tenant operating system, but the repository contained only a scaffold.

The implemented demo reconciles the two: a public acquisition flow leads into one operator's planning workspace. It is not presented as a live nationwide marketplace or a functioning fulfillment business.

## Four review rounds

### 1. Scope review

**Question:** Is the launch product a national consumer marketplace or an operator tool?

**Decision:** The public-facing demo is a single-city (Los Angeles) assessment flow. The internal workspace proves the first operator workflow. Multi-tenant SaaS is a later phase.

**Acceptance:** A visitor can reach a clear, city-specific assessment flow; the UI never claims nationwide coverage, live availability, or confirmed booking.

### 2. Safety and claims review

**Question:** Which requests need human escalation, and what must the product never promise?

**Decision:** Damage stops the move as submitted. Large tanks, marine/reef systems, custom installations, unknown elevator access, complex stairs, unready destinations, short lead time, and out-of-area routes need review. No insurance, underwriting, survival, or automatic-booking claims are permitted.

**Acceptance:** Identical inputs always return the same disposition and reason codes. A stop/review disposition displays an actionable remedy rather than a price.

### 3. Architecture review

**Question:** How can an end-to-end demo deploy safely without credentials or pretending to have backend services?

**Decision:** Keep all product rules as pure TypeScript. Persist fictional queue data only to browser `localStorage`. Make the absence of durable storage, payment, email/SMS, maps, real uploads, authentication, and booking explicit.

**Acceptance:** The demo works after a static Vercel deployment, its assessment unit tests pass, and browser persistence/reset behave predictably.

### 4. UX and release review

**Question:** Does the experience support public intake, dispatcher review, plan visibility, and a field workflow without hiding crucial risk?

**Decision:** Build three connected views: landing → guided assessment → operations workspace. The workspace exposes reasons, crew/loadout/water/timeline outputs and a linear move-day protocol. Completed controls document fictional events; they do not create a guarantee.

**Acceptance:** The experience is responsive, keyboard-focusable, tells users the data is demo-only, and succeeds on typecheck, unit tests, and production build.

## Next production phases

1. Verify one actual pilot city, contracting/fulfillment operator, licensing, partner agreements, emergency protocol, and approved legal language.
2. Add authenticated tenant isolation, durable database storage, consent/audit trail, secure photo storage, retention/deletion controls, and operator RBAC.
3. Add real service-area/configuration rules, dispatcher review and override audit, schedule/crew/inventory conflict detection, and customer communications.
4. Only then integrate hosted payments, CRM, mapping, SMS/email, analytics, and optional AI-assisted photo intake extraction.

None of those systems should be represented as working before credentials, policy, and human operating ownership exist.
