-- has_paid_access(uid) let a signed-in user ask about any account. Replaced by one that only reads the caller's own profile.
drop policy "bundles by plan" on public.bundles;
drop function public.has_paid_access(uuid);
create function public.has_paid_access() returns boolean
language sql stable security invoker set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and (p.plan = 'lifetime' or (p.plan = 'monthly' and p.plan_expires_at > now()))
  );
$$;
revoke execute on function public.has_paid_access() from public, anon;
grant execute on function public.has_paid_access() to authenticated;
create policy "bundles by plan" on public.bundles for select to authenticated
  using (access = 'all' or public.has_paid_access());
