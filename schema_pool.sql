-- Shared pool (R154): deal names, HubSpot links and autofill phrases shared between accounts you invite.
-- Run once: Supabase dashboard -> SQL Editor -> New query -> paste all -> Run. Safe to run again.
-- It does not touch the workspaces / kv tables: every account keeps its own private data.

create table if not exists public.pools (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Shared pool',
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.pool_members (
  pool_id uuid not null references public.pools(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  primary key (pool_id, user_id)
);
create table if not exists public.pool_invites (
  code text primary key,
  pool_id uuid not null references public.pools(id) on delete cascade,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  used_by uuid,
  used_at timestamptz
);
-- only two kinds of row: key 'names' (deal name + HubSpot link) and key 'phrases' (autofill text)
create table if not exists public.pool_kv (
  pool_id uuid not null references public.pools(id) on delete cascade,
  key text not null check (key in ('names','phrases')),
  value text not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (pool_id, key)
);

create or replace function public.pool_kv_bump() returns trigger language plpgsql as $$
begin new.version := old.version + 1; new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
drop trigger if exists pool_kv_bump on public.pool_kv;
create trigger pool_kv_bump before update on public.pool_kv for each row execute function public.pool_kv_bump();

create or replace function public.is_pool_member(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.pool_members m where m.pool_id = p and m.user_id = auth.uid());
$$;

alter table public.pools enable row level security;
alter table public.pool_members enable row level security;
alter table public.pool_invites enable row level security;
alter table public.pool_kv enable row level security;

drop policy if exists pool_select on public.pools;
create policy pool_select on public.pools for select to authenticated using (public.is_pool_member(id));
drop policy if exists pm_select on public.pool_members;
create policy pm_select on public.pool_members for select to authenticated using (user_id = auth.uid());
-- pool_invites: no policy = nobody can read or write it directly; the functions below do it
drop policy if exists pkv_select on public.pool_kv;
create policy pkv_select on public.pool_kv for select to authenticated using (public.is_pool_member(pool_id));
drop policy if exists pkv_insert on public.pool_kv;
create policy pkv_insert on public.pool_kv for insert to authenticated with check (public.is_pool_member(pool_id));
drop policy if exists pkv_update on public.pool_kv;
create policy pkv_update on public.pool_kv for update to authenticated using (public.is_pool_member(pool_id)) with check (public.is_pool_member(pool_id));
-- no delete rule on purpose

-- the signed-in user's pool (created the first time they ask)
create or replace function public.pool_ensure() returns uuid
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select pool_id into p from public.pool_members where user_id = auth.uid() order by created_at limit 1;
  if p is null then
    insert into public.pools (owner_id) values (auth.uid()) returning id into p;
    insert into public.pool_members (pool_id, user_id, role) values (p, auth.uid(), 'owner');
  end if;
  return p;
end $$;

-- a one-use invite code, valid 7 days, only for members
create or replace function public.pool_invite() returns text
language plpgsql security definer set search_path = public as $$
declare p uuid; c text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select pool_id into p from public.pool_members where user_id = auth.uid() order by created_at limit 1;
  if p is null then raise exception 'no pool'; end if;
  c := upper(substr(md5(random()::text || clock_timestamp()::text || auth.uid()::text), 1, 10));
  insert into public.pool_invites (code, pool_id) values (c, p);
  return c;
end $$;

-- join with a code; an account that is alone in its own pool moves over, one that shares a pool must leave first
create or replace function public.pool_join(c text) returns uuid
language plpgsql security definer set search_path = public as $$
declare inv public.pool_invites; mine uuid; n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into inv from public.pool_invites where code = upper(trim(c)) and used_by is null and created_at > now() - interval '7 days' for update;
  if inv.code is null then raise exception 'invalid or used code'; end if;
  select pool_id into mine from public.pool_members where user_id = auth.uid() order by created_at limit 1;
  if mine is not null and mine = inv.pool_id then return mine; end if;
  if mine is not null then
    select count(*) into n from public.pool_members where pool_id = mine;
    if n > 1 then raise exception 'leave your current pool first'; end if;
    delete from public.pool_members where pool_id = mine and user_id = auth.uid();
  end if;
  insert into public.pool_members (pool_id, user_id, role) values (inv.pool_id, auth.uid(), 'member') on conflict do nothing;
  update public.pool_invites set used_by = auth.uid(), used_at = now() where code = inv.code;
  return inv.pool_id;
end $$;

create or replace function public.pool_leave() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.pool_members where user_id = auth.uid();
end $$;

create or replace function public.pool_people() returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.pool_members where pool_id in (select pool_id from public.pool_members where user_id = auth.uid());
$$;

revoke all on public.pools, public.pool_members, public.pool_invites, public.pool_kv from anon;
grant select on public.pools, public.pool_members to authenticated;
grant select, insert, update on public.pool_kv to authenticated;
grant execute on function public.pool_ensure(), public.pool_invite(), public.pool_join(text), public.pool_leave(), public.pool_people() to authenticated;

-- ===== R169: pool admin. Run this whole file again in Supabase (safe to repeat). =====
-- The admin is whoever owns a pool (your account already does). The admin sees everyone who signed up and can put them in the pool, or take them out, without a code.
create table if not exists public.pool_settings (
  pool_id uuid primary key references public.pools(id) on delete cascade,
  auto_add boolean not null default false
);
alter table public.pool_settings enable row level security;   -- no policy: only the functions below touch it
revoke all on public.pool_settings from anon, authenticated;

create or replace function public.pool_admin_pool() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.pools where owner_id = auth.uid() order by created_at limit 1;
$$;

create or replace function public.pool_admin_state() returns json
language plpgsql security definer set search_path = public as $$
declare p uuid; a boolean;
begin
  p := public.pool_admin_pool();
  if auth.uid() is null or p is null then return json_build_object('admin', false); end if;
  select coalesce((select auto_add from public.pool_settings where pool_id = p), false) into a;
  return json_build_object('admin', true, 'pool', p, 'auto', a,
    'members', (select count(*) from public.pool_members where pool_id = p),
    'users', (select count(*) from auth.users));
end $$;

create or replace function public.pool_admin_users()
returns table (user_id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz, in_pool boolean, role text)
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  p := public.pool_admin_pool();
  if auth.uid() is null or p is null then raise exception 'admin only'; end if;
  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at, (m.user_id is not null), m.role
    from auth.users u left join public.pool_members m on m.user_id = u.id and m.pool_id = p
    order by u.created_at desc limit 500;
end $$;

-- put an account into the admin's pool (it leaves any other pool it was in)
create or replace function public.pool_admin_add(u uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  p := public.pool_admin_pool();
  if auth.uid() is null or p is null then raise exception 'admin only'; end if;
  if not exists (select 1 from auth.users where id = u) then raise exception 'no such account'; end if;
  delete from public.pool_members where user_id = u and pool_id <> p;
  insert into public.pool_members (pool_id, user_id, role) values (p, u, 'member') on conflict do nothing;
  return true;
end $$;

create or replace function public.pool_admin_remove(u uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  p := public.pool_admin_pool();
  if auth.uid() is null or p is null then raise exception 'admin only'; end if;
  if u = auth.uid() then raise exception 'the admin cannot be removed'; end if;
  delete from public.pool_members where pool_id = p and user_id = u;
  return true;
end $$;

create or replace function public.pool_admin_auto(on_ boolean) returns boolean
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  p := public.pool_admin_pool();
  if auth.uid() is null or p is null then raise exception 'admin only'; end if;
  insert into public.pool_settings (pool_id, auto_add) values (p, on_) on conflict (pool_id) do update set auto_add = excluded.auto_add;
  return on_;
end $$;

-- every new sign-up joins the pool while "automatic" is on; a failure here never blocks a sign-up
create or replace function public.pool_on_signup() returns trigger
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  select pool_id into p from public.pool_settings where auto_add order by pool_id limit 1;
  if p is not null then insert into public.pool_members (pool_id, user_id, role) values (p, new.id, 'member') on conflict do nothing; end if;
  return new;
exception when others then return new;
end $$;
drop trigger if exists pool_on_signup on auth.users;
create trigger pool_on_signup after insert on auth.users for each row execute function public.pool_on_signup();

grant execute on function public.pool_admin_state(), public.pool_admin_users(), public.pool_admin_add(uuid), public.pool_admin_remove(uuid), public.pool_admin_auto(boolean) to authenticated;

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
