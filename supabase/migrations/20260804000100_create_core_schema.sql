create extension if not exists pgcrypto with schema extensions;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z][a-z0-9_]*$'),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z][a-z0-9_]*\.(list|show|create|edit|delete|export)$'),
  resource text not null,
  action text not null check (action in ('list', 'show', 'create', 'edit', 'delete', 'export')),
  created_at timestamptz not null default now(),
  unique (resource, action)
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create table public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  code text not null unique check (code ~ '^[A-Za-z0-9_-]{2,40}$'),
  contact_name text,
  phone text check (phone is null or phone ~ '^1[3-9][0-9]{9}$'),
  email text check (email is null or email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  city text,
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended', 'terminated')),
  contract_expired_at timestamptz,
  remark text check (remark is null or length(remark) <= 1000),
  created_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index suppliers_status_idx on public.suppliers(status);
create index suppliers_city_idx on public.suppliers(city);
create index suppliers_created_at_idx on public.suppliers(created_at desc);
create index suppliers_name_idx on public.suppliers(name);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger roles_set_updated_at
before update on public.roles
for each row execute function public.set_updated_at();

create trigger suppliers_set_updated_at
before update on public.suppliers
for each row execute function public.set_updated_at();

create or replace function public.protect_supplier_created_by()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.created_by = old.created_by;
  return new;
end;
$$;

create trigger suppliers_protect_created_by
before update on public.suppliers
for each row execute function public.protect_supplier_created_by();

insert into public.roles (id, key, name) values
  ('10000000-0000-0000-0000-000000000001', 'super_admin', '超级管理员'),
  ('10000000-0000-0000-0000-000000000002', 'admin', '管理员'),
  ('10000000-0000-0000-0000-000000000003', 'operator', '操作员'),
  ('10000000-0000-0000-0000-000000000004', 'viewer', '只读用户');

insert into public.permissions (key, resource, action) values
  ('suppliers.list', 'suppliers', 'list'),
  ('suppliers.show', 'suppliers', 'show'),
  ('suppliers.create', 'suppliers', 'create'),
  ('suppliers.edit', 'suppliers', 'edit'),
  ('suppliers.delete', 'suppliers', 'delete'),
  ('suppliers.export', 'suppliers', 'export');

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.key = 'super_admin'
   or (r.key = 'admin' and p.action in ('list', 'show', 'create', 'edit', 'delete', 'export'))
   or (r.key = 'operator' and p.action in ('list', 'show', 'create', 'edit'))
   or (r.key = 'viewer' and p.action in ('list', 'show'));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  viewer_role_id uuid;
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;

  select id into viewer_role_id from public.roles where key = 'viewer';
  if viewer_role_id is not null then
    insert into public.user_roles (user_id, role_id)
    values (new.id, viewer_role_id)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.has_permission(permission_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_id = ur.role_id
    join public.permissions p on p.id = rp.permission_id
    where ur.user_id = auth.uid()
      and p.key = permission_key
  );
$$;

create or replace function public.current_user_permissions()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select distinct p.key
  from public.user_roles ur
  join public.role_permissions rp on rp.role_id = ur.role_id
  join public.permissions p on p.id = rp.permission_id
  where ur.user_id = auth.uid()
  order by p.key;
$$;

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.suppliers enable row level security;

create policy "profiles_select_own"
on public.profiles for select to authenticated
using (id = auth.uid());

create policy "profiles_update_own"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "suppliers_select_with_permission"
on public.suppliers for select to authenticated
using (public.has_permission('suppliers.list') or public.has_permission('suppliers.show'));

create policy "suppliers_insert_with_permission"
on public.suppliers for insert to authenticated
with check (public.has_permission('suppliers.create') and created_by = auth.uid());

create policy "suppliers_update_with_permission"
on public.suppliers for update to authenticated
using (public.has_permission('suppliers.edit'))
with check (public.has_permission('suppliers.edit'));

create policy "suppliers_delete_with_permission"
on public.suppliers for delete to authenticated
using (public.has_permission('suppliers.delete'));

revoke all on table public.roles, public.permissions, public.user_roles, public.role_permissions from anon, authenticated;
revoke all on function public.has_permission(text), public.current_user_permissions() from public, anon;
grant execute on function public.has_permission(text), public.current_user_permissions() to authenticated;
grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.suppliers to authenticated;
