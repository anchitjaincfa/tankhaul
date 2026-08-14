# TankHaul Pro

An honest, browser-local demonstration of a specialist aquarium-move workflow.

It starts with the IdeaBrowser brief from 2026-08-13: a city-specific acquisition site for a fish-tank moving service. The demo then follows that request into the operator workflow a real aquarium professional would need: a deterministic assessment, explainable result, crew/loadout/water plan, and a phone-first move-day protocol.

## What works now

- Los Angeles pilot landing page with clear service-boundary language
- Four-step assessment intake for contact/timing, system, access, and destination readiness
- A deterministic, versioned `assessMove(input)` rules engine
  - `BOOKABLE`
  - `TECH_REVIEW_REQUIRED`
  - `NOT_MOVEABLE_AS_IS`
- Explainable reason codes, remedies, planning range, crew, container/loadout, water plan, and timeline
- Fictional seeded operations queue plus locally submitted demo assessments
- Editable local lifecycle state, dispatcher notes, and move-day protocol controls
- Demo reset; data is stored only in the current browser's `localStorage`
- Unit tests for assessment rules and a production build gate

## What it intentionally does not claim to do

This is not a live moving company, marketplace, booking system, payment flow, CRM, or insurance product. It does not persist data to a server, send email/SMS, accept payments, upload photos, show real availability, or authenticate users. It must not be used to collect real customer data.

Those integrations need real operator ownership, legal review, credentials, retention policies, and durable tenant-isolated storage. Their seams are documented in [the plan](docs/PLAN.md).

## Run locally

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

## Product principles

1. **Safety and money stay deterministic.** AI may someday extract draft intake details, but it cannot decide safety, bookability, or price.
2. **No automatic promise.** A completed assessment is not a booking. A review result has specific reasons and next actions.
3. **No fake assurance.** The demo makes no insurance, underwriting, availability, or livestock-survival claims.
4. **Demo data stays obvious.** All scenarios are fictional and all changes stay in the browser.

## Architecture

The rules engine in `src/lib/assessment.ts` is pure TypeScript and is covered by Vitest. `src/lib/demo-data.ts` provides fictional scenarios. `src/app/page.tsx` is a single-client-page demo that persists only its demo queue to `localStorage`.

A production implementation should introduce authenticated tenant isolation, a durable repository, consent/audit records, actual dispatch ownership, approved rule configuration, and a reviewed integration strategy before handling live leads.
