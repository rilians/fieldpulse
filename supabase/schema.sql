-- =====================================================================
-- FieldPulse — AI-Assisted Field & Fulfillment Command Center
-- Skema PostgreSQL 15+ (Supabase) — sesuai PRD §5.2 (ERD) & §6.1
-- Jalankan di Supabase SQL Editor, atau via MCP create_migration.
-- =====================================================================

create extension if not exists "pgcrypto";
-- PostGIS (PRD §6.1) — aktifkan bila tersedia di project:
-- create extension if not exists postgis;

-- ---------------------------------------------------------------------
-- ENUMS
-- ---------------------------------------------------------------------
create type user_role       as enum ('admin','supervisor','technician');
create type capacity_status as enum ('normal','congested','outage');
create type task_status     as enum ('queued','in_progress','pending_issue','completed','cancelled');
create type risk_level      as enum ('none','at_risk','exception');
create type action_type     as enum ('reassign','escalate','reschedule','notify');
create type decision_type   as enum ('pending','approved','rejected');

-- ---------------------------------------------------------------------
-- 1. zones
-- ---------------------------------------------------------------------
create table if not exists public.zones (
  id         uuid primary key default gen_random_uuid(),
  code       varchar(30)  not null unique,
  name       varchar(100) not null,
  region     varchar(100) not null,
  created_at timestamptz  not null default now()
);

-- ---------------------------------------------------------------------
-- 2. users  (admin, supervisor/dispatcher, technician)
-- ---------------------------------------------------------------------
create table if not exists public.users (
  id         uuid primary key default gen_random_uuid(),
  name       varchar(120) not null,
  email      varchar(150) not null unique,
  phone      varchar(30),
  role       user_role    not null,
  zone_id    uuid references public.zones(id) on delete set null,
  is_active  boolean      not null default true,
  created_at timestamptz  not null default now()
);

-- ---------------------------------------------------------------------
-- 3. service_points
-- ---------------------------------------------------------------------
create table if not exists public.service_points (
  id             uuid primary key default gen_random_uuid(),
  zone_id        uuid not null references public.zones(id) on delete cascade,
  code           varchar(50)  not null unique,
  name           varchar(150) not null,
  latitude       decimal(10,7) not null,
  longitude      decimal(10,7) not null,
  capacity_status capacity_status not null default 'normal',
  updated_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. tasks
-- ---------------------------------------------------------------------
create table if not exists public.tasks (
  id                uuid primary key default gen_random_uuid(),
  task_code         varchar(40) not null unique,
  title             varchar(200) not null,
  zone_id           uuid not null references public.zones(id) on delete cascade,
  service_point_id  uuid references public.service_points(id) on delete set null,
  assigned_to       uuid references public.users(id) on delete set null,
  status            task_status not null default 'queued',
  risk_level        risk_level  not null default 'none',
  sla_start_at      timestamptz not null,
  sla_due_at        timestamptz not null,
  scheduled_start_at timestamptz,
  scheduled_end_at   timestamptz,
  progress_pct      smallint not null default 0 check (progress_pct between 0 and 100),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint tasks_sla_window check (sla_due_at >= sla_start_at),
  constraint tasks_schedule_window check (
    scheduled_end_at is null or scheduled_start_at is null or scheduled_end_at >= scheduled_start_at)
);

-- ---------------------------------------------------------------------
-- 5. task_status_logs  (audit trail immutable)
-- ---------------------------------------------------------------------
create table if not exists public.task_status_logs (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references public.tasks(id) on delete cascade,
  changed_by uuid references public.users(id) on delete set null,
  from_status varchar(30),
  to_status   varchar(30) not null,
  notes       text,
  latitude    decimal(10,7),
  longitude   decimal(10,7),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6. recommendations
-- ---------------------------------------------------------------------
create table if not exists public.recommendations (
  id                  uuid primary key default gen_random_uuid(),
  task_id             uuid not null references public.tasks(id) on delete cascade,
  issue_summary       text not null,
  confidence_score    decimal(5,2) not null check (confidence_score between 0 and 100),
  action_type         action_type not null,
  suggested_assignee_id uuid references public.users(id) on delete set null,
  decision            decision_type not null default 'pending',
  decided_by          uuid references public.users(id) on delete set null,
  decided_at          timestamptz,
  created_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- INDEXES (filter dashboard: zona, status, risiko, teknisi, SLA)
-- ---------------------------------------------------------------------
create index if not exists idx_tasks_zone_status   on public.tasks(zone_id, status);
create index if not exists idx_tasks_risk          on public.tasks(risk_level);
create index if not exists idx_tasks_assigned      on public.tasks(assigned_to);
create index if not exists idx_tasks_sla_due       on public.tasks(sla_due_at);
create index if not exists idx_tasks_schedule      on public.tasks(assigned_to, scheduled_start_at, scheduled_end_at);
create index if not exists idx_logs_task_created   on public.task_status_logs(task_id, created_at desc);
create index if not exists idx_recs_task_decision  on public.recommendations(task_id, decision);
create index if not exists idx_points_zone         on public.service_points(zone_id);
create index if not exists idx_users_zone_role     on public.users(zone_id, role);

-- ---------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists trg_tasks_touch on public.tasks;
create trigger trg_tasks_touch before update on public.tasks
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_points_touch on public.service_points;
create trigger trg_points_touch before update on public.service_points
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- SLA RISK SCORING (PRD §3) — dipanggil worker tiap 60 detik (§6.1)
--   exception : lewat sla_due_at & belum selesai, pending_issue,
--               atau double-booking (jadwal overlap teknisi sama)
--   at_risk   : sisa SLA <= 45 mnt dan (belum mulai / progress < 25%),
--               atau sisa SLA <= 15 mnt
--   none      : sisanya (on track)
-- ---------------------------------------------------------------------
create or replace function public.recompute_task_risk(p_task_id uuid)
returns public.risk_level language plpgsql as $$
declare
  t public.tasks%rowtype;
  overlap boolean;
  remain_min double precision;
begin
  select * into t from public.tasks where id = p_task_id;
  if not found then return 'none'; end if;

  if t.status in ('completed','cancelled') then
    update public.tasks set risk_level='none' where id=p_task_id; return 'none';
  end if;

  remain_min := extract(epoch from (t.sla_due_at - now())) / 60;

  select exists (
    select 1 from public.tasks o
    where o.id <> t.id and o.assigned_to = t.assigned_to
      and o.status not in ('completed','cancelled')
      and o.scheduled_start_at < t.scheduled_end_at
      and t.scheduled_start_at < o.scheduled_end_at
  ) into overlap;

  if remain_min < 0 or t.status = 'pending_issue' or overlap then
    update public.tasks set risk_level='exception' where id=p_task_id; return 'exception';
  end if;

  if remain_min <= 45 and (t.status='queued' or t.progress_pct < 25) then
    update public.tasks set risk_level='at_risk' where id=p_task_id; return 'at_risk';
  end if;

  if remain_min <= 15 then
    update public.tasks set risk_level='at_risk' where id=p_task_id; return 'at_risk';
  end if;

  update public.tasks set risk_level='none' where id=p_task_id; return 'none';
end $$;

create or replace function public.recompute_all_risks()
returns void language plpgsql as $$
declare r record;
begin
  for r in select id from public.tasks where status not in ('completed','cancelled') loop
    perform public.recompute_task_risk(r.id);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- VIEW: dashboard summary (GET /api/v1/dashboard/summary)
-- ---------------------------------------------------------------------
create or replace view public.v_dashboard_summary as
select
  z.id   as zone_id,
  z.code as zone_code,
  z.name as zone_name,
  count(t.id) filter (where t.status in ('queued','in_progress','pending_issue')) as active_tasks,
  count(t.id) filter (where t.status = 'in_progress')  as in_progress,
  count(t.id) filter (where t.status = 'completed')    as completed_today,
  count(t.id) filter (where t.sla_due_at < now()
                       and t.status not in ('completed','cancelled')) as late,
  count(t.id) filter (where t.risk_level = 'at_risk')   as at_risk,
  count(t.id) filter (where t.risk_level = 'exception') as exceptions
from public.zones z
left join public.tasks t on t.zone_id = z.id
group by z.id, z.code, z.name;

-- ---------------------------------------------------------------------
-- ROW LEVEL SECURITY (RBAC per zona — PRD §4.4)
-- Aktifkan policies sesuai kebutuhan auth Supabase Anda.
-- Default deny untuk anon; sesuaikan sebelum go-live.
-- ---------------------------------------------------------------------
alter table public.zones            enable row level security;
alter table public.users            enable row level security;
alter table public.service_points   enable row level security;
alter table public.tasks            enable row level security;
alter table public.task_status_logs enable row level security;
alter table public.recommendations  enable row level security;

-- Contoh policy permissive untuk pengembangan (ganti dengan JWT claims role/zone):
create policy "authenticated full access (dev)" on public.zones
  for all to authenticated using (true) with check (true);
create policy "authenticated full access (dev)" on public.users
  for all to authenticated using (true) with check (true);
create policy "authenticated full access (dev)" on public.service_points
  for all to authenticated using (true) with check (true);
create policy "authenticated full access (dev)" on public.tasks
  for all to authenticated using (true) with check (true);
create policy "authenticated full access (dev)" on public.task_status_logs
  for all to authenticated using (true) with check (true);
create policy "authenticated full access (dev)" on public.recommendations
  for all to authenticated using (true) with check (true);

-- =====================================================================
-- SEED (zona Jabodetabek, node, supervisor + teknisi) — idempotent
-- =====================================================================
insert into public.zones (id, code, name, region) values
  ('11111111-1111-1111-1111-111111111111','BGR','Bogor','Jawa Barat'),
  ('22222222-2222-2222-2222-222222222222','JKT','Jakarta Utara','DKI Jakarta'),
  ('33333333-3333-3333-3333-333333333333','DPK','Depok','Jawa Barat'),
  ('44444444-4444-4444-4444-444444444444','BKS','Bekasi','Jawa Barat'),
  ('55555555-5555-5555-5555-555555555555','TNG','Tangerang','Banten')
on conflict (code) do nothing;

insert into public.users (id, name, email, phone, role, zone_id) values
  ('a0000000-0000-0000-0000-000000000001','Sara Khan','sara.khan@fieldpulse.id','+62 812-0000-001','supervisor','11111111-1111-1111-1111-111111111111'),
  ('a0000000-0000-0000-0000-000000000002','Rizky Pratama','rizky.pratama@fieldpulse.id','+62 812-2041-778','technician','11111111-1111-1111-1111-111111111111'),
  ('a0000000-0000-0000-0000-000000000003','Siti Rahmawati','siti.rahmawati@fieldpulse.id','+62 813-8810-442','technician','11111111-1111-1111-1111-111111111111'),
  ('a0000000-0000-0000-0000-000000000004','Budi Santoso','budi.santoso@fieldpulse.id','+62 821-3345-901','technician','33333333-3333-3333-3333-333333333333'),
  ('a0000000-0000-0000-0000-000000000005','Dewi Anggraini','dewi.anggraini@fieldpulse.id','+62 856-7712-308','technician','22222222-2222-2222-2222-222222222222'),
  ('a0000000-0000-0000-0000-000000000006','Fajar Nugroho','fajar.nugroho@fieldpulse.id','+62 812-9904-617','technician','44444444-4444-4444-4444-444444444444'),
  ('a0000000-0000-0000-0000-000000000007','Maria Lestari','maria.lestari@fieldpulse.id','+62 877-2208-554','technician','55555555-5555-5555-5555-555555555555'),
  ('a0000000-0000-0000-0000-000000000008','Omar Siddiq','omar.siddiq@fieldpulse.id','+62 819-6650-229','technician','22222222-2222-2222-2222-222222222222'),
  ('a0000000-0000-0000-0000-000000000009','Agus Wijaya','agus.wijaya@fieldpulse.id','+62 852-4417-880','technician','33333333-3333-3333-3333-333333333333')
on conflict (email) do nothing;

insert into public.service_points (zone_id, code, name, latitude, longitude, capacity_status) values
  ('11111111-1111-1111-1111-111111111111','BGR-HUB-01','Bogor Hub — Baranangsiang',-6.5950000,106.8160000,'congested'),
  ('11111111-1111-1111-1111-111111111111','STL-NODE-04','Sentul Node',-6.5670000,106.8750000,'normal'),
  ('33333333-3333-3333-3333-333333333333','DPK-NODE-02','Depok Margonda Node',-6.3700000,106.8320000,'normal'),
  ('22222222-2222-2222-2222-222222222222','JKT-DC-01','Jakarta Utara DC',-6.1100000,106.8900000,'congested'),
  ('44444444-4444-4444-4444-444444444444','BKS-HUB-03','Bekasi Hub — Summarecon',-6.2380000,106.9940000,'normal'),
  ('55555555-5555-5555-5555-555555555555','TNG-NODE-05','Tangerang BSD Node',-6.3020000,106.6520000,'normal'),
  ('11111111-1111-1111-1111-111111111111','CBN-BTS-11','Cibinong BTS 11',-6.4840000,106.8550000,'outage'),
  ('22222222-2222-2222-2222-222222222222','JKT-BTS-07','Kelapa Gading BTS 07',-6.1620000,106.9080000,'normal')
on conflict (code) do nothing;
