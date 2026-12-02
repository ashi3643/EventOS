-- Enforce tenant consistency at the database boundary.
-- These composite foreign keys prevent records in one organization from
-- referencing clients, vendors or events owned by another organization.

alter table public.clients
  add constraint clients_org_id_id_key unique (organization_id, id);
alter table public.event_types
  add constraint event_types_org_id_id_key unique (organization_id, id);
alter table public.events
  add constraint events_org_id_id_key unique (organization_id, id);
alter table public.vendors
  add constraint vendors_org_id_id_key unique (organization_id, id);

-- Replace single-column references with tenant-aware references.
alter table public.events drop constraint if exists events_client_id_fkey;
alter table public.events drop constraint if exists events_event_type_id_fkey;
alter table public.events
  add constraint events_org_client_fkey
  foreign key (organization_id, client_id)
  references public.clients (organization_id, id)
  on delete set null (client_id);
alter table public.events
  add constraint events_org_event_type_fkey
  foreign key (organization_id, event_type_id)
  references public.event_types (organization_id, id)
  on delete set null (event_type_id);

alter table public.event_functions drop constraint if exists event_functions_event_id_fkey;
alter table public.event_functions
  add constraint event_functions_org_event_fkey
  foreign key (organization_id, event_id)
  references public.events (organization_id, id)
  on delete cascade;

alter table public.vendor_bookings drop constraint if exists vendor_bookings_event_id_fkey;
alter table public.vendor_bookings drop constraint if exists vendor_bookings_vendor_id_fkey;
alter table public.vendor_bookings
  add constraint vendor_bookings_org_event_fkey
  foreign key (organization_id, event_id)
  references public.events (organization_id, id)
  on delete cascade;
alter table public.vendor_bookings
  add constraint vendor_bookings_org_vendor_fkey
  foreign key (organization_id, vendor_id)
  references public.vendors (organization_id, id)
  on delete restrict;

alter table public.tasks drop constraint if exists tasks_event_id_fkey;
alter table public.tasks
  add constraint tasks_org_event_fkey
  foreign key (organization_id, event_id)
  references public.events (organization_id, id)
  on delete cascade;

alter table public.payment_records drop constraint if exists payment_records_event_id_fkey;
alter table public.payment_records
  add constraint payment_records_org_event_fkey
  foreign key (organization_id, event_id)
  references public.events (organization_id, id)
  on delete cascade;

alter table public.communication_logs drop constraint if exists communication_logs_event_id_fkey;
alter table public.communication_logs drop constraint if exists communication_logs_client_id_fkey;
alter table public.communication_logs
  add constraint communication_logs_org_event_fkey
  foreign key (organization_id, event_id)
  references public.events (organization_id, id)
  on delete set null (event_id);
alter table public.communication_logs
  add constraint communication_logs_org_client_fkey
  foreign key (organization_id, client_id)
  references public.clients (organization_id, id)
  on delete set null (client_id);

-- Prevent an organization from being left without an owner.
create or replace function public.prevent_last_org_owner_removal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  remaining_owners integer;
begin
  if old.role = 'owner'
     and (tg_op = 'DELETE' or new.role <> 'owner' or new.organization_id <> old.organization_id) then
    select count(*) into remaining_owners
    from public.memberships m
    where m.organization_id = old.organization_id
      and m.role = 'owner'
      and m.id <> old.id;

    if remaining_owners = 0 then
      raise exception 'An organization must retain at least one owner';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists memberships_prevent_last_owner_removal on public.memberships;
create trigger memberships_prevent_last_owner_removal
before delete or update of role, organization_id on public.memberships
for each row execute function public.prevent_last_org_owner_removal();

comment on constraint events_org_client_fkey on public.events is
  'Ensures an event can only reference a client in the same organization.';
comment on constraint vendor_bookings_org_vendor_fkey on public.vendor_bookings is
  'Ensures a vendor booking can only reference a vendor in the same organization.';
