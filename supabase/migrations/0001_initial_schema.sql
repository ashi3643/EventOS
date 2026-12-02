-- EventOS initial schema
-- Apply in a Supabase project after reviewing the migration.
create extension if not exists pgcrypto;

create type public.member_role as enum ('owner', 'admin', 'planner', 'finance', 'member', 'viewer');
create type public.event_status as enum ('enquiry', 'planning', 'confirmed', 'in_progress', 'completed', 'cancelled');
create type public.task_status as enum ('todo', 'in_progress', 'blocked', 'done', 'cancelled');
create type public.payment_status as enum ('pending', 'partially_paid', 'paid', 'overdue', 'cancelled', 'refunded');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  default_currency char(3) not null default 'INR',
  default_locale text not null default 'en-IN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'member',
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);
create index memberships_user_id_idx on public.memberships(user_id);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  preferred_locale text not null default 'en-IN',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index clients_org_idx on public.clients(organization_id);

create table public.event_types (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  key text not null,
  name text not null,
  config jsonb not null default '{}'::jsonb,
  version integer not null default 1 check (version > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, key, version)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  event_type_id uuid references public.event_types(id) on delete set null,
  name text not null,
  status public.event_status not null default 'enquiry',
  start_date date,
  end_date date,
  venue text,
  guest_count integer check (guest_count is null or guest_count >= 0),
  estimated_value numeric(14,2) not null default 0 check (estimated_value >= 0),
  currency char(3) not null default 'INR',
  custom_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create index events_org_start_idx on public.events(organization_id, start_date);

create table public.event_functions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  venue text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index event_functions_event_idx on public.event_functions(event_id);

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  category text,
  contact_name text,
  email text,
  phone text,
  gstin text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index vendors_org_idx on public.vendors(organization_id);

create table public.vendor_bookings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  vendor_id uuid not null references public.vendors(id) on delete restrict,
  scope text,
  committed_amount numeric(14,2) not null default 0 check (committed_amount >= 0),
  paid_amount numeric(14,2) not null default 0 check (paid_amount >= 0 and paid_amount <= committed_amount),
  status text not null default 'proposed',
  created_at timestamptz not null default now()
);
create index vendor_bookings_event_idx on public.vendor_bookings(event_id);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  title text not null,
  description text,
  status public.task_status not null default 'todo',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  assignee_user_id uuid references auth.users(id) on delete set null,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_org_due_idx on public.tasks(organization_id, due_at);

create table public.payment_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  direction text not null check (direction in ('incoming', 'outgoing')),
  description text not null,
  amount numeric(14,2) not null check (amount > 0),
  currency char(3) not null default 'INR',
  status public.payment_status not null default 'pending',
  due_date date,
  paid_at timestamptz,
  provider text,
  provider_reference text,
  verification_source text not null default 'manual' check (verification_source in ('manual', 'provider_webhook', 'imported')),
  created_at timestamptz not null default now()
);
create index payment_records_event_idx on public.payment_records(event_id);

create table public.communication_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid references public.events(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  channel text not null check (channel in ('whatsapp', 'phone', 'email', 'in_person', 'other')),
  direction text check (direction in ('inbound', 'outbound')),
  summary text not null,
  external_reference text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index communication_logs_event_idx on public.communication_logs(event_id);

-- Security-definer membership check avoids recursive RLS evaluation on memberships.
create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.memberships m
    where m.organization_id = target_org and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.has_org_role(target_org uuid, allowed_roles public.member_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.memberships m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.role = any(allowed_roles)
  );
$$;

alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.clients enable row level security;
alter table public.event_types enable row level security;
alter table public.events enable row level security;
alter table public.event_functions enable row level security;
alter table public.vendors enable row level security;
alter table public.vendor_bookings enable row level security;
alter table public.tasks enable row level security;
alter table public.payment_records enable row level security;
alter table public.communication_logs enable row level security;

create policy "members can view their organizations" on public.organizations
for select using (public.is_org_member(id));
create policy "owners and admins update organizations" on public.organizations
for update using (public.has_org_role(id, array['owner','admin']::public.member_role[]))
with check (public.has_org_role(id, array['owner','admin']::public.member_role[]));

create policy "members can view memberships" on public.memberships
for select using (public.is_org_member(organization_id));
create policy "owners and admins manage memberships" on public.memberships
for all using (public.has_org_role(organization_id, array['owner','admin']::public.member_role[]))
with check (public.has_org_role(organization_id, array['owner','admin']::public.member_role[]));

-- Tenant-owned operational records: members read; elevated roles write.
do $$
declare t text;
begin
  foreach t in array array['clients','event_types','events','event_functions','vendors','vendor_bookings','tasks','communication_logs'] loop
    execute format('create policy "members read %1$s" on public.%1$I for select using (public.is_org_member(organization_id))', t);
    execute format('create policy "planners write %1$s" on public.%1$I for all using (public.has_org_role(organization_id, array[''owner'',''admin'',''planner'']::public.member_role[])) with check (public.has_org_role(organization_id, array[''owner'',''admin'',''planner'']::public.member_role[]))', t);
  end loop;
end $$;

create policy "members read payment records" on public.payment_records
for select using (public.is_org_member(organization_id));
create policy "finance and admins manage payment records" on public.payment_records
for all using (public.has_org_role(organization_id, array['owner','admin','finance']::public.member_role[]))
with check (public.has_org_role(organization_id, array['owner','admin','finance']::public.member_role[]));

-- Note: cross-table organization consistency (event/client/vendor ownership) must also be
-- enforced in trusted server actions or with additional composite-FK constraints before production.
