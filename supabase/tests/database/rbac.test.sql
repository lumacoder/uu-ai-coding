begin;

create extension if not exists pgtap with schema extensions;

select plan(54);

select is(
  (select count(*)::integer from public.roles),
  4,
  'four built-in roles exist'
);

select is(
  (select count(*)::integer from public.permissions where resource = 'suppliers'),
  6,
  'supplier CRUD and export permissions exist'
);

select is(
  (select count(*)::integer from public.roles where is_system),
  4,
  'four built-in roles are protected system roles'
);

select is(
  (select count(*)::integer from public.permissions where resource in ('roles', 'permissions', 'menus')),
  15,
  'system management permissions exist'
);

select is(
  (select count(*)::integer from public.menus),
  6,
  'default navigation contains six entries'
);

select is(
  (select count(*)::integer from public.suppliers),
  12,
  'local supplier seed contains twelve rows'
);

set local role authenticated;
set local request.jwt.claims = '{"sub":"20000000-0000-0000-0000-000000000004","role":"authenticated"}';

select ok(public.has_permission('suppliers.list'), 'viewer can list suppliers');
select ok(public.has_permission('suppliers.show'), 'viewer can show suppliers');
select is(public.has_permission('suppliers.create'), false, 'viewer cannot create suppliers');
select is(public.has_permission('suppliers.edit'), false, 'viewer cannot edit suppliers');
select is(public.has_permission('suppliers.delete'), false, 'viewer cannot delete suppliers');
select is((select count(*)::integer from public.suppliers), 12, 'viewer can read supplier rows through RLS');
select is(public.has_permission('roles.list'), false, 'viewer cannot manage roles');
select is((select count(*)::integer from public.current_user_navigation()), 2, 'viewer sees dashboard and suppliers navigation');
select is((select count(*)::integer from public.menus), 0, 'viewer cannot query menu configuration directly');

reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"20000000-0000-0000-0000-000000000003","role":"authenticated"}';

select ok(public.has_permission('suppliers.create'), 'operator can create suppliers');
select ok(public.has_permission('suppliers.edit'), 'operator can edit suppliers');
select is(public.has_permission('suppliers.delete'), false, 'operator cannot delete suppliers');
select is(public.has_permission('roles.list'), false, 'operator cannot manage roles');
select is((select count(*)::integer from public.roles), 0, 'operator cannot query role configuration');

reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"20000000-0000-0000-0000-000000000002","role":"authenticated"}';

select ok(public.has_permission('suppliers.delete'), 'admin can delete suppliers');
select ok(public.has_permission('suppliers.export'), 'admin can export suppliers');
select ok(public.has_permission('roles.edit'), 'admin can edit roles');
select ok(public.has_permission('menus.edit'), 'admin can edit menus');
select is((select count(*)::integer from public.current_user_navigation()), 6, 'admin sees system management navigation');

reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"20000000-0000-0000-0000-000000000004","role":"authenticated"}';

select throws_ok(
  $$insert into public.suppliers (name, code, created_by) values ('越权供应商', 'DENIED-01', '20000000-0000-0000-0000-000000000004')$$,
  '42501',
  null,
  'viewer insert is rejected by RLS'
);

select lives_ok(
  $$update public.suppliers set city = '越权城市' where code = 'BJ-QH-001'$$,
  'viewer update request is safely filtered by RLS'
);

select is(
  (select city from public.suppliers where code = 'BJ-QH-001'),
  '北京',
  'viewer cannot change supplier rows'
);

select lives_ok(
  $$delete from public.suppliers where code = 'BJ-QH-001'$$,
  'viewer delete request is safely filtered by RLS'
);

select is(
  (select count(*)::integer from public.suppliers where code = 'BJ-QH-001'),
  1,
  'viewer cannot delete supplier rows'
);

reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"20000000-0000-0000-0000-000000000003","role":"authenticated"}';

select lives_ok(
  $$insert into public.suppliers (name, code, created_by) values ('操作员新增供应商', 'OP-NEW-01', '20000000-0000-0000-0000-000000000003')$$,
  'operator insert is allowed by RLS'
);

select lives_ok(
  $$update public.suppliers set city = '操作员已更新' where code = 'BJ-QH-001'$$,
  'operator can update a supplier created by another user'
);

select is(
  (select city from public.suppliers where code = 'BJ-QH-001'),
  '操作员已更新',
  'operator update changes the requested field'
);

select lives_ok(
  $$update public.suppliers set created_by = '20000000-0000-0000-0000-000000000004' where code = 'BJ-QH-001'$$,
  'created_by protection trigger accepts and normalizes update'
);

select is(
  (select created_by::text from public.suppliers where code = 'BJ-QH-001'),
  '20000000-0000-0000-0000-000000000001',
  'created_by remains immutable after update'
);

select lives_ok(
  $$delete from public.suppliers where code = 'BJ-QH-001'$$,
  'operator delete request is safely filtered by RLS'
);

select is(
  (select count(*)::integer from public.suppliers where code = 'BJ-QH-001'),
  1,
  'operator cannot delete supplier rows'
);

reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"20000000-0000-0000-0000-000000000002","role":"authenticated"}';

select lives_ok(
  $$delete from public.suppliers where code = 'OP-NEW-01'$$,
  'admin can delete supplier rows'
);

select is(
  (select count(*)::integer from public.suppliers where code = 'OP-NEW-01'),
  0,
  'admin delete removes the supplier row'
);

select lives_ok(
  $$insert into public.roles (key, name, description) values ('auditor', '审计员', '测试自定义角色')$$,
  'admin can create a custom role'
);

select lives_ok(
  $$update public.roles set key = 'changed_admin', name = '后台管理员' where key = 'admin'$$,
  'admin can update the display name of a system role'
);

select is(
  (select key from public.roles where id = '10000000-0000-0000-0000-000000000002'),
  'admin',
  'system role key remains immutable'
);

select throws_ok(
  $$delete from public.roles where key = 'viewer'$$,
  '23514',
  null,
  'system role cannot be deleted'
);

select lives_ok(
  $$insert into public.permissions (key, resource, action, name) values ('reports.list', 'reports', 'list', '查看报表')$$,
  'admin can create a custom permission'
);

select lives_ok(
  $$select public.set_role_permissions((select id from public.roles where key = 'auditor'), array['reports.list'])$$,
  'role permission assignment is atomic'
);

select is(
  (
    select count(*)::integer
    from public.role_permissions rp
    join public.roles r on r.id = rp.role_id
    join public.permissions p on p.id = rp.permission_id
    where r.key = 'auditor' and p.key = 'reports.list'
  ),
  1,
  'custom role receives the selected permission'
);

select lives_ok(
  $$insert into public.menus (key, label, path, icon, sort_order) values ('custom_report', '自定义报表', '/custom-report', 'file-text', 100)$$,
  'admin can create a custom menu'
);

select lives_ok(
  $$update public.menus set is_enabled = false, label = '后台配置' where key = 'system'$$,
  'admin can rename a system menu'
);

select ok(
  (select is_enabled from public.menus where key = 'system'),
  'system menu cannot be disabled'
);

select throws_ok(
  $$delete from public.menus where key = 'system_roles'$$,
  '23514',
  null,
  'system menu cannot be deleted'
);

select is(
  (select count(*)::integer from public.current_user_navigation()),
  7,
  'new enabled menu appears in navigation'
);

select lives_ok(
  $$delete from public.roles where key = 'auditor'$$,
  'unassigned custom role can be deleted'
);

reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"20000000-0000-0000-0000-000000000001","role":"authenticated"}';

select is(
  (select count(*)::integer from public.current_user_permissions()),
  (select count(*)::integer from public.permissions),
  'super admin has every current permission'
);

select ok(
  public.has_permission('reports.list'),
  'super admin automatically has newly created permissions'
);

select * from finish();
rollback;
