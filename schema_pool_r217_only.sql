-- R217: an account that is not in the pool yet (signed up before "automatic" was switched on, or the sign-up trigger did not run)
-- is added the first time it asks, but ONLY while the admin's "add new sign-ups automatically" switch is on.
create or replace function public.pool_auto_join() returns uuid
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  if auth.uid() is null then return null; end if;
  select pool_id into p from public.pool_members where user_id = auth.uid() order by created_at limit 1;
  if p is not null then return p; end if;
  select pool_id into p from public.pool_settings where auto_add order by pool_id limit 1;
  if p is null then return null; end if;
  insert into public.pool_members (pool_id, user_id, role) values (p, auth.uid(), 'member') on conflict do nothing;
  return p;
end $$;
grant execute on function public.pool_auto_join() to authenticated;
