-- Restrict security-definer helpers and index tenant-aware foreign keys.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

alter function public.is_org_member(uuid) set schema private;
alter function public.has_org_role(uuid, public.member_role[]) set schema private;
revoke all on function private.is_org_member(uuid) from public, anon;
revoke all on function private.has_org_role(uuid, public.member_role[]) from public, anon;
grant execute on function private.is_org_member(uuid) to authenticated, service_role;
grant execute on function private.has_org_role(uuid, public.member_role[]) to authenticated, service_role;

revoke all on function public.create_organization(text, text) from public, anon;
grant execute on function public.create_organization(text, text) to authenticated, service_role;
revoke all on function public.prevent_last_org_owner_removal() from public, anon, authenticated;
revoke all on function public.rls_auto_enable() from public, anon, authenticated;

create index if not exists events_org_client_idx on public.events(organization_id, client_id);
create index if not exists events_org_type_idx on public.events(organization_id, event_type_id);
create index if not exists event_functions_org_event_idx on public.event_functions(organization_id, event_id);
create index if not exists vendor_bookings_org_event_idx on public.vendor_bookings(organization_id, event_id);
create index if not exists vendor_bookings_org_vendor_idx on public.vendor_bookings(organization_id, vendor_id);
create index if not exists tasks_org_event_idx on public.tasks(organization_id, event_id);
create index if not exists tasks_assignee_user_idx on public.tasks(assignee_user_id);
create index if not exists payment_records_org_event_idx on public.payment_records(organization_id, event_id);
create index if not exists communication_logs_org_event_idx on public.communication_logs(organization_id, event_id);
create index if not exists communication_logs_org_client_idx on public.communication_logs(organization_id, client_id);
