# EventOS

India-first event operations software for event planners and agencies.

EventOS is being built as a configurable, multi-tenant platform. The initial product focus is wedding planners, while the underlying event engine is designed to support other event categories without hardcoding industry-specific workflows.

## Product principles

- **Operations system of record:** keep event plans, approvals, tasks, vendor commitments, budgets, and payment status connected.
- **WhatsApp-first, not WhatsApp-dependent:** keep WhatsApp as a primary communication channel while EventOS stores operational context.
- **India-ready foundations:** INR, UPI payment references, GST-aware document settings, and multilingual UX.
- **Configurable by design:** event types, functions, custom fields, workflows, and module entitlements are data-driven.
- **Secure multi-tenancy:** every organization-owned record is scoped to its tenant and protected by authorization checks.

## Initial MVP

1. Organization, membership, and role foundations
2. Configurable event types, functions, and event lifecycle
3. Client and vendor records
4. Event budgets and payment tracking
5. Tasks, approvals, and deadlines
6. WhatsApp click-to-chat and communication logs
7. GST business profile and configurable tax settings
8. Dashboard for upcoming events, overdue work, and pending payments

Ticketing, public registration, seating design, advanced inventory, native mobile apps, and full accounting integrations are intentionally out of the first MVP.

## Technical direction

Start with a modular monolith:

- Next.js and TypeScript
- Supabase (PostgreSQL, Auth, and Storage)
- Tenant-scoped data access and row-level security
- Provider adapters for payments and messaging
- Typed domain services for financial and permission-sensitive operations

Avoid premature microservices. Keep core business rules typed and validated; use configuration for workflows and forms, not as a substitute for domain logic.

## Development status

This repository is the project starting point. Product scope and architecture are documented here; implementation and automated tests will be added incrementally.

## Important safeguards

- Never use unofficial WhatsApp Web automation.
- Treat verified payment-provider webhooks as the source of truth for online payment status.
- Keep manual payment confirmation distinct from provider-verified payment.
- Do not assume a universal GST rate; tax treatment depends on the transaction and business context.
- Do not store secrets in source control.
