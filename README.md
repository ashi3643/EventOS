# EventOS

India-first event operations software for event planners and agencies.

## Current implementation

This repository now contains a first authenticated, database-backed workflow:

- Email/password sign-up, sign-in and sign-out through Supabase Auth
- Organization workspace creation with an owner membership
- Authenticated workspace dashboard backed by PostgreSQL
- Event creation with status, dates, venue, guest count and INR estimated value
- Organization membership checks and PostgreSQL row-level security

The product is still an early MVP. Client/vendor CRUD, event editing, tasks, financial documents, verified payments, WhatsApp Cloud API and production hardening are not yet implemented.

## Run locally

Requirements: Node.js 22 and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Supabase setup (required)

1. Create a Supabase project.
2. In Supabase SQL Editor, review and apply migrations in order: `0001_initial_schema.sql`, `0002_organization_bootstrap.sql`, `0003_tenant_integrity.sql`, `0004_security_and_indexes.sql`, then `0005_rls_policy_hardening.sql`.
3. In Supabase project settings, copy the Project URL and anon/public key.
4. Add them to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

5. In Supabase Authentication settings, configure the site URL and allowed redirect URLs for your local and deployed app URLs.
6. For local development, add `http://localhost:3000/**` to the allowed redirect URLs if required by your Supabase auth configuration.
7. Never expose or commit the service-role key. The app uses the anon key and user session; RLS enforces tenant access.

## First use

1. Start the app and open `/signup`.
2. Create an account. If email confirmation is enabled in Supabase, confirm the email and then sign in.
3. Create your organization workspace.
4. Create your first event from the dashboard.

## Architecture

- Modular monolith with Next.js App Router and TypeScript.
- Supabase PostgreSQL, Auth and RLS.
- Organization-scoped records; user membership determines access.
- Event types and custom data are configurable; core business operations remain typed.
- Manual payment records remain distinct from provider-verified webhook events.
- WhatsApp remains a communication channel; EventOS is the operational system of record.
- INR is the default currency. GST calculation and invoice issuance require separately reviewed tax rules.

## Security and production notes

RLS policies and tenant-aware composite foreign keys protect organization boundaries, but this is not a completed security audit. Before production, add automated RLS/integration tests, audit logging, rate limiting, account recovery, invite and membership-management workflows, stronger operational monitoring and a reviewed backup/restore plan. Do not use sample or manual payment data as proof of money received. Never use unofficial WhatsApp Web automation.

## Build status

- [x] Next.js application scaffold and responsive UI
- [x] Initial tenant-aware schema and RLS policies
- [x] Supabase email/password authentication flow
- [x] Organization creation and owner membership onboarding
- [x] Authenticated, database-backed dashboard
- [x] Database-backed event creation
- [x] Tenant-safe cross-table foreign keys and last-owner protection
- [x] Restricted security-definer helper functions and indexed tenant relationships
- [x] Authenticated-only, operation-specific RLS policies
- [x] Generated TypeScript database types from the live Supabase schema
- [ ] Event detail, editing and archive workflows
- [ ] Client and vendor management
- [ ] Tasks, approvals and assignments
- [ ] Budgets, payment reconciliation and GST-ready documents
- [ ] Official WhatsApp Cloud API integration and consent management
- [ ] Automated security/integration tests and production deployment
