-- Restrict tenant policies to authenticated users and avoid overlapping
-- permissive SELECT policies caused by FOR ALL write policies.
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;

drop policy if exists "members can view their organizations" on public.organizations;
drop policy if exists "owners and admins update organizations" on public.organizations;
create policy "authenticated members view organizations" on public.organizations
  for select to authenticated using (private.is_org_member(id));
create policy "owners and admins update organizations" on public.organizations
  for update to authenticated
  using (private.has_org_role(id, array['owner','admin']::public.member_role[]))
  with check (private.has_org_role(id, array['owner','admin']::public.member_role[]));

drop policy if exists "members can view memberships" on public.memberships;
drop policy if exists "owners and admins manage memberships" on public.memberships;
create policy "authenticated members view memberships" on public.memberships
  for select to authenticated using (private.is_org_member(organization_id));
create policy "owners and admins insert memberships" on public.memberships
  for insert to authenticated
  with check (private.has_org_role(organization_id, array['owner','admin']::public.member_role[]));
create policy "owners and admins update memberships" on public.memberships
  for update to authenticated
  using (private.has_org_role(organization_id, array['owner','admin']::public.member_role[]))
  with check (private.has_org_role(organization_id, array['owner','admin']::public.member_role[]));
create policy "owners and admins delete memberships" on public.memberships
  for delete to authenticated
  using (private.has_org_role(organization_id, array['owner','admin']::public.member_role[]));

do $$
declare t text;
begin
  foreach t in array array['clients','event_types','events','event_functions','vendors','vendor_bookings','tasks','communication_logs'] loop
    execute format('drop policy if exists %I on public.%I', 'members read ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'planners write ' || t, t);
    execute format('create policy %I on public.%I for select to authenticated using (private.is_org_member(organization_id))', 'members read ' || t, t);
    execute format('create policy %I on public.%I for insert to authenticated with check (private.has_org_role(organization_id, array[''owner'',''admin'',''planner'']::public.member_role[]))', 'planners insert ' || t, t);
    execute format('create policy %I on public.%I for update to authenticated using (private.has_org_role(organization_id, array[''owner'',''admin'',''planner'']::public.member_role[])) with check (private.has_org_role(organization_id, array[''owner'',''admin'',''planner'']::public.member_role[]))', 'planners update ' || t, t);
    execute format('create policy %I on public.%I for delete to authenticated using (private.has_org_role(organization_id, array[''owner'',''admin'',''planner'']::public.member_role[]))', 'planners delete ' || t, t);
  end loop;
end $$;

drop policy if exists "members read payment records" on public.payment_records;
drop policy if exists "finance and admins manage payment records" on public.payment_records;
create policy "authenticated members read payment records" on public.payment_records
  for select to authenticated using (private.is_org_member(organization_id));
create policy "finance insert payment records" on public.payment_records
  for insert to authenticated
  with check (private.has_org_role(organization_id, array['owner','admin','finance']::public.member_role[]));
create policy "finance update payment records" on public.payment_records
  for update to authenticated
  using (private.has_org_role(organization_id, array['owner','admin','finance']::public.member_role[]))
  with check (private.has_org_role(organization_id, array['owner','admin','finance']::public.member_role[]));
create policy "finance delete payment records" on public.payment_records
  for delete to authenticated
  using (private.has_org_role(organization_id, array['owner','admin','finance']::public.member_role[]));

revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
