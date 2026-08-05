alter table public.roles
  add column description text,
  add column is_system boolean not null default false;

alter table public.permissions
  add column name text,
  add column description text,
  add column is_system boolean not null default false,
  add column updated_at timestamptz not null default now();

update public.roles
set
  is_system = true,
  description = case key
    when 'super_admin' then '拥有系统全部权限，不受角色权限勾选影响。'
    when 'admin' then '负责业务配置和系统日常管理。'
    when 'operator' then '负责业务数据新增和编辑。'
    when 'viewer' then '仅可查看被授权的业务数据。'
  end;

update public.permissions
set
  is_system = true,
  name = case action
    when 'list' then '查看列表'
    when 'show' then '查看详情'
    when 'create' then '新增'
    when 'edit' then '编辑'
    when 'delete' then '删除'
    when 'export' then '导出'
  end;

alter table public.permissions alter column name set not null;

create trigger permissions_set_updated_at
before update on public.permissions
for each row execute function public.set_updated_at();

insert into public.permissions (key, resource, action, name, description, is_system)
select
  resource || '.' || action,
  resource,
  action,
  action_name,
  resource_name || '：' || action_name,
  true
from (
  values
    ('roles', '角色管理'),
    ('permissions', '权限管理'),
    ('menus', '菜单管理')
) as resources(resource, resource_name)
cross join (
  values
    ('list', '查看列表'),
    ('show', '查看详情'),
    ('create', '新增'),
    ('edit', '编辑'),
    ('delete', '删除')
) as actions(action, action_name);

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.key in ('super_admin', 'admin')
  and p.resource in ('roles', 'permissions', 'menus')
on conflict do nothing;

create table public.menus (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z][a-z0-9_]*$'),
  label text not null check (length(trim(label)) between 1 and 60),
  path text check (path is null or path ~ '^/'),
  icon text not null default 'circle',
  parent_id uuid references public.menus(id) on delete restrict,
  permission_key text references public.permissions(key) on update cascade on delete restrict,
  sort_order integer not null default 100 check (sort_order between 0 and 9999),
  is_enabled boolean not null default true,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index menus_path_unique_idx
on public.menus(path)
where path is not null;

create index menus_parent_sort_idx
on public.menus(parent_id, sort_order, label);

create trigger menus_set_updated_at
before update on public.menus
for each row execute function public.set_updated_at();

insert into public.menus (
  id, key, label, path, icon, parent_id, permission_key,
  sort_order, is_enabled, is_system
) values
  ('40000000-0000-0000-0000-000000000001', 'dashboard', '工作台', '/', 'layout-dashboard', null, null, 10, true, true),
  ('40000000-0000-0000-0000-000000000002', 'suppliers', '供应商管理', '/suppliers', 'package', null, 'suppliers.list', 20, true, true),
  ('40000000-0000-0000-0000-000000000003', 'system', '系统管理', null, 'settings', null, 'roles.list', 900, true, true),
  ('40000000-0000-0000-0000-000000000004', 'system_roles', '角色管理', '/system/roles', 'shield-check', '40000000-0000-0000-0000-000000000003', 'roles.list', 10, true, true),
  ('40000000-0000-0000-0000-000000000005', 'system_permissions', '权限管理', '/system/permissions', 'key-round', '40000000-0000-0000-0000-000000000003', 'permissions.list', 20, true, true),
  ('40000000-0000-0000-0000-000000000006', 'system_menus', '菜单管理', '/system/menus', 'menu', '40000000-0000-0000-0000-000000000003', 'menus.list', 30, true, true);

create or replace function public.has_permission(permission_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    exists (
      select 1
      from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = auth.uid()
        and r.key = 'super_admin'
    )
    or exists (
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
  select p.key
  from public.permissions p
  where
    exists (
      select 1
      from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = auth.uid()
        and r.key = 'super_admin'
    )
    or exists (
      select 1
      from public.user_roles ur
      join public.role_permissions rp on rp.role_id = ur.role_id
      where ur.user_id = auth.uid()
        and rp.permission_id = p.id
    )
  order by p.key;
$$;

create or replace function public.current_user_navigation()
returns table (
  id uuid,
  key text,
  label text,
  path text,
  icon text,
  parent_id uuid,
  sort_order integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select m.id, m.key, m.label, m.path, m.icon, m.parent_id, m.sort_order
  from public.menus m
  where m.is_enabled
    and (m.permission_key is null or public.has_permission(m.permission_key))
  order by m.sort_order, m.label;
$$;

create or replace function public.set_role_permissions(
  target_role_id uuid,
  selected_permission_keys text[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_role_key text;
  requested_count integer;
  matched_count integer;
begin
  if not public.has_permission('roles.edit') then
    raise exception 'permission denied' using errcode = '42501';
  end if;

  select r.key into target_role_key
  from public.roles r
  where r.id = target_role_id;

  if target_role_key is null then
    raise exception 'role not found' using errcode = 'P0002';
  end if;

  if target_role_key = 'super_admin' then
    return;
  end if;

  requested_count := coalesce(cardinality(selected_permission_keys), 0);
  select count(*) into matched_count
  from public.permissions p
  where p.key = any(coalesce(selected_permission_keys, array[]::text[]));

  if requested_count <> matched_count then
    raise exception 'unknown permission key' using errcode = '22023';
  end if;

  delete from public.role_permissions rp where rp.role_id = target_role_id;

  insert into public.role_permissions (role_id, permission_id)
  select target_role_id, p.id
  from public.permissions p
  where p.key = any(coalesce(selected_permission_keys, array[]::text[]));
end;
$$;

create or replace function public.protect_system_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.is_system then
      raise exception 'system role cannot be deleted' using errcode = '23514';
    end if;
    if exists (select 1 from public.user_roles ur where ur.role_id = old.id) then
      raise exception 'assigned role cannot be deleted' using errcode = '23503';
    end if;
    return old;
  end if;

  if old.is_system then
    new.key := old.key;
    new.is_system := true;
  end if;
  return new;
end;
$$;

create trigger roles_protect_system
before update or delete on public.roles
for each row execute function public.protect_system_role();

revoke all on function public.protect_system_role() from public, anon, authenticated;

create or replace function public.protect_system_permission()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' and old.is_system then
    raise exception 'system permission cannot be deleted' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' and old.is_system then
    new.key := old.key;
    new.resource := old.resource;
    new.action := old.action;
    new.is_system := true;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger permissions_protect_system
before update or delete on public.permissions
for each row execute function public.protect_system_permission();

create or replace function public.protect_system_menu()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' and old.is_system then
    raise exception 'system menu cannot be deleted' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' and old.is_system then
    new.key := old.key;
    new.path := old.path;
    new.parent_id := old.parent_id;
    new.permission_key := old.permission_key;
    new.is_enabled := true;
    new.is_system := true;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger menus_protect_system
before update or delete on public.menus
for each row execute function public.protect_system_menu();

alter table public.menus enable row level security;

create policy "roles_select_with_permission"
on public.roles for select to authenticated
using (public.has_permission('roles.list') or public.has_permission('roles.show'));

create policy "roles_insert_with_permission"
on public.roles for insert to authenticated
with check (public.has_permission('roles.create') and not is_system);

create policy "roles_update_with_permission"
on public.roles for update to authenticated
using (public.has_permission('roles.edit'))
with check (public.has_permission('roles.edit'));

create policy "roles_delete_with_permission"
on public.roles for delete to authenticated
using (public.has_permission('roles.delete'));

create policy "permissions_select_with_permission"
on public.permissions for select to authenticated
using (public.has_permission('permissions.list') or public.has_permission('permissions.show'));

create policy "permissions_insert_with_permission"
on public.permissions for insert to authenticated
with check (public.has_permission('permissions.create') and not is_system);

create policy "permissions_update_with_permission"
on public.permissions for update to authenticated
using (public.has_permission('permissions.edit'))
with check (public.has_permission('permissions.edit'));

create policy "permissions_delete_with_permission"
on public.permissions for delete to authenticated
using (public.has_permission('permissions.delete'));

create policy "role_permissions_select_with_permission"
on public.role_permissions for select to authenticated
using (
  public.has_permission('roles.list')
  or public.has_permission('roles.show')
  or public.has_permission('roles.edit')
);

create policy "menus_select_with_permission"
on public.menus for select to authenticated
using (public.has_permission('menus.list') or public.has_permission('menus.show'));

create policy "menus_insert_with_permission"
on public.menus for insert to authenticated
with check (public.has_permission('menus.create') and not is_system);

create policy "menus_update_with_permission"
on public.menus for update to authenticated
using (public.has_permission('menus.edit'))
with check (public.has_permission('menus.edit'));

create policy "menus_delete_with_permission"
on public.menus for delete to authenticated
using (public.has_permission('menus.delete'));

revoke all on function public.current_user_navigation(), public.set_role_permissions(uuid, text[]) from public, anon;
grant execute on function public.current_user_navigation(), public.set_role_permissions(uuid, text[]) to authenticated;

grant select, insert, update, delete on table public.roles, public.permissions, public.menus to authenticated;
grant select on table public.role_permissions to authenticated;
