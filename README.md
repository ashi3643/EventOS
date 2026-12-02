# EventOS

India-first event operations software for event planners and agencies.

**Current build:** an early Next.js dashboard foundation with sample workspace data and an initial Supabase schema. The dashboard is a UI preview; it is not yet connected to live records, payments, or WhatsApp.

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The dashboard preview runs without Supabase credentials. Supabase credentials are required when enabling data-backed features.

## Supabase setup

1. Create a Supabase project.
2. Open the SQL Editor and review/apply migrations in `supabase/migrations` in filename order.
3. Copy the project URL and anon key into `.env.local`.
4. Never expose the service-role key in browser code or commit secrets.

The initial schema establishes organizations, memberships, clients, configurable event types, events/functions, vendors/bookings, tasks, payment records, and communication logs. RLS policies provide a first tenant-isolation layer. Before production, add automated policy tests, audit logging, and a security review.

## Architecture decisions

- Modular monolith first; no premature microservices.
- Organization-scoped records and explicit membership-based authorization.
- Configurable event types and custom JSON data, with typed core business entities.
- Manual payment records are distinct from provider-verified webhook events.
- WhatsApp is a communication channel; EventOS is the operational system of record.
- INR is the default currency; tax calculation and invoice issuance need separately reviewed GST rules.

## Build status

- [x] Project scaffold and responsive dashboard preview
- [x] Initial tenant-aware database schema and RLS policies
- [ ] Authentication and organization onboarding
- [ ] Database-backed events, clients, vendors, and tasks
- [ ] Budget, payment reconciliation, and GST document workflows
- [ ] WhatsApp Cloud API integration and consent management
- [ ] Automated tests, CI, and production deployment

Sample dashboard figures are illustrative and must not be treated as customer or financial data.
