# TankHaul Pro

**Move operations for aquarium professionals.**

Scope the system, decide whether it can be moved, plan the water, crew, containers and timeline,
run move day from a phone, and hand the customer a record that proves what happened.

Built from the IdeaBrowser "Idea of the Day" for 2026-08-13 — *"A moving company for fish tanks."*
12M US households keep aquariums and ~1.2M of them move each year, but national van-rental companies
contractually prohibit live animals and general movers decline the job. Supply is a fragmented long
tail of local fish stores and maintenance techs, none of whom have software.

TankHaul Pro is **multi-tenant vertical SaaS sold to those shops** — not a consumer marketplace.

## The idea in one screen

Everything in the product is a view over one pure, deterministic function:

```ts
assess(JobInputs, TenantConfig) -> Assessment
```

Change any input — "destination saltwater isn't ready", "the tank has a damaged seam", "the freight
elevator is unavailable" — and bookability, move shape, crew plan, equipment loadout, water plan,
biofilter continuity plan, timeline, estimate and assurance eligibility all recompute together,
with a diff of what changed and why.

## Design rules

1. **Money and animal-safety thresholds are deterministic code.** The model extracts, proposes and
   explains; it never decides. Every dollar traces to a rule; every override is audited.
2. **Refusing to quote is a feature.** Intake ends in `BOOKABLE`, `TECH_REVIEW_REQUIRED` or
   `NOT_MOVEABLE_AS_IS` — with reasons and remedies, not always a price.
3. **No fake insurance.** The product never says "insured", "underwritten" or "survival guaranteed".
   Move Assurance is a protocol record plus a parametric service credit when an objective critical
   control is breached.

## Stack

Next.js 16 · TypeScript · Tailwind v4 · Drizzle + Postgres (Supabase, `tankhaul` schema) ·
Zod · Anthropic SDK (vision scoping + protocol module selection only) · Vitest · Vercel.

## Status

Private prototype. Seeded demo data; Stripe in test mode.
