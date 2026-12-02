-- Organization bootstrap: lets an authenticated user create the first tenant
-- and become its owner atomically. Apply after 0001_initial_schema.sql.
create or replace function public.create_organization(p_name text, p_slug text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_org_id uuid;
  v_slug text;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_name is null or length(trim(p_name)) < 2 or length(trim(p_name)) > 120 then
    raise exception 'Organization name must be between 2 and 120 characters';
  end if;

  v_slug := lower(regexp_replace(trim(coalesce(p_slug, '')), '[^a-z0-9]+', '-', 'g'));
  v_slug := trim(both '-' from v_slug);

  if length(v_slug) < 3 or length(v_slug) > 60 then
    raise exception 'Organization slug must be between 3 and 60 valid characters';
  end if;

  insert into public.organizations (name, slug)
  values (trim(p_name), v_slug)
  returning id into v_org_id;

  insert into public.memberships (organization_id, user_id, role)
  values (v_org_id, v_user_id, 'owner');

  return v_org_id;
end;
$$;

revoke all on function public.create_organization(text, text) from public;
grant execute on function public.create_organization(text, text) to authenticated;

-- Membership helper functions are only needed by authenticated RLS evaluations.
revoke all on function public.is_org_member(uuid) from public;
revoke all on function public.has_org_role(uuid, public.member_role[]) from public;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.member_role[]) to authenticated;
