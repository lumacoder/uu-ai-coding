-- Local-only accounts. Never reuse these credentials in a hosted project.
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
) values
  ('00000000-0000-0000-0000-000000000000', '20000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'super_admin@local.test', extensions.crypt('LocalOnly123!', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"本地超级管理员"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '20000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'admin@local.test', extensions.crypt('LocalOnly123!', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"本地管理员"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '20000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'operator@local.test', extensions.crypt('LocalOnly123!', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"本地操作员"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '20000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'viewer@local.test', extensions.crypt('LocalOnly123!', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"本地只读用户"}', now(), now(), '', '', '', '');

insert into auth.identities (
  id,
  provider_id,
  user_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
) values
  ('30000000-0000-0000-0000-000000000001', 'super_admin@local.test', '20000000-0000-0000-0000-000000000001', '{"sub":"20000000-0000-0000-0000-000000000001","email":"super_admin@local.test"}', 'email', now(), now(), now()),
  ('30000000-0000-0000-0000-000000000002', 'admin@local.test', '20000000-0000-0000-0000-000000000002', '{"sub":"20000000-0000-0000-0000-000000000002","email":"admin@local.test"}', 'email', now(), now(), now()),
  ('30000000-0000-0000-0000-000000000003', 'operator@local.test', '20000000-0000-0000-0000-000000000003', '{"sub":"20000000-0000-0000-0000-000000000003","email":"operator@local.test"}', 'email', now(), now(), now()),
  ('30000000-0000-0000-0000-000000000004', 'viewer@local.test', '20000000-0000-0000-0000-000000000004', '{"sub":"20000000-0000-0000-0000-000000000004","email":"viewer@local.test"}', 'email', now(), now(), now());

delete from public.user_roles
where user_id in (
  '20000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000002',
  '20000000-0000-0000-0000-000000000003',
  '20000000-0000-0000-0000-000000000004'
);

insert into public.user_roles (user_id, role_id) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003'),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004');

insert into public.suppliers (
  name, code, contact_name, phone, email, city, status,
  contract_expired_at, remark, created_by
) values
  ('北京启航科技有限公司', 'BJ-QH-001', '张伟', '13800138001', 'zhangwei@example.com', '北京', 'active', now() + interval '180 days', '核心软件供应商', '20000000-0000-0000-0000-000000000001'),
  ('上海云海数据有限公司', 'SH-YH-002', '李娜', '13900139002', 'lina@example.com', '上海', 'active', now() + interval '90 days', null, '20000000-0000-0000-0000-000000000001'),
  ('深圳智造设备有限公司', 'SZ-ZZ-003', '王强', '13600136003', 'wangqiang@example.com', '深圳', 'pending', null, '等待资质复核', '20000000-0000-0000-0000-000000000001'),
  ('杭州星河网络有限公司', 'HZ-XH-004', '陈晨', '13700137004', 'chenchen@example.com', '杭州', 'suspended', now() - interval '10 days', '合同续签中', '20000000-0000-0000-0000-000000000001'),
  ('广州远见咨询有限公司', 'GZ-YJ-005', '刘敏', '13500135005', 'liumin@example.com', '广州', 'active', now() + interval '365 days', null, '20000000-0000-0000-0000-000000000001'),
  ('成都青云服务有限公司', 'CD-QY-006', '赵磊', '13400134006', 'zhaolei@example.com', '成都', 'terminated', now() - interval '100 days', '合作已结束', '20000000-0000-0000-0000-000000000001'),
  ('南京金陵物流有限公司', 'NJ-JL-007', '周琪', '13300133007', 'zhouqi@example.com', '南京', 'active', now() + interval '45 days', null, '20000000-0000-0000-0000-000000000001'),
  ('武汉长江办公有限公司', 'WH-CJ-008', '吴桐', '13200132008', 'wutong@example.com', '武汉', 'pending', null, '首次洽谈', '20000000-0000-0000-0000-000000000001'),
  ('西安古都安防有限公司', 'XA-GD-009', '郑宇', '13100131009', 'zhengyu@example.com', '西安', 'suspended', now() + interval '15 days', '整改观察期', '20000000-0000-0000-0000-000000000001'),
  ('苏州园林工程有限公司', 'SZ-YL-010', '孙悦', '13000130010', 'sunyue@example.com', '苏州', 'active', now() + interval '240 days', null, '20000000-0000-0000-0000-000000000001'),
  ('青岛海风贸易有限公司', 'QD-HF-011', '马宁', '18900189011', 'maning@example.com', '青岛', 'active', now() + interval '300 days', null, '20000000-0000-0000-0000-000000000001'),
  ('厦门鹭岛设计有限公司', 'XM-LD-012', '许静', '18800188012', 'xujing@example.com', '厦门', 'pending', null, '设计方案评审中', '20000000-0000-0000-0000-000000000001');

