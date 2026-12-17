-- CareBloom Hospital Platform — Full Supabase Schema
-- Run this in Supabase Dashboard -> SQL Editor

-- 1. User Profiles (Auto-populated on Email or Google Sign-Up)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  age integer check (age is null or (age >= 1 and age <= 115)),
  gender text check (gender is null or gender in ('Male', 'Female', 'Other')),
  phone text,
  preferred_campus text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "users_manage_own_profile" on public.profiles;
create policy "users_manage_own_profile"
  on public.profiles
  for all
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Departments / Centers of Excellence
create table if not exists public.departments (
  id text primary key,
  name text not null,
  name_hi text not null,
  prefix text not null,
  floor text not null default 'Main Wing',
  default_room text not null,
  default_minutes integer not null default 8,
  sla_minutes integer not null default 20,
  active boolean not null default true
);

-- 3. Doctors & Rooms
create table if not exists public.doctors (
  id text primary key,
  name text not null,
  qualification text not null default 'MD Specialist',
  department_id text not null references public.departments(id) on delete cascade,
  room text not null,
  floor text not null default 'Main Wing',
  status text not null default 'available' check (status in ('available', 'busy', 'break'))
);

-- 4. Outpatient Queue Tickets
create table if not exists public.queue (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  department_id text not null default 'cardiac',
  doctor_id text,
  visit_mode text not null default 'walk_in' check (visit_mode in ('walk_in', 'appointment')),
  visit_reason text not null default 'New Consultation',
  booking_ref text,
  patient_label text,
  age_group text not null default 'adult' check (age_group in ('youth', 'adult', 'senior')),
  priority text not null default 'standard' check (priority in ('standard', 'appointment', 'senior', 'urgent')),
  room text,
  floor text,
  status text not null default 'triage' check (status in ('triage', 'waiting', 'in_service', 'hold', 'completed', 'cancelled')),
  vitals jsonb,
  assistance_alert text check (assistance_alert is null or assistance_alert in ('wheelchair', 'unwell', 'water')),
  transferred_from text,
  created_at timestamptz not null default now(),
  called_at timestamptz,
  completed_at timestamptz
);

create index if not exists idx_queue_dept_status on public.queue (department_id, status, created_at);
create index if not exists idx_queue_user on public.queue (user_id);

-- 5. Post-Visit CSAT Feedback
create table if not exists public.feedback (
  ticket_id bigint primary key references public.queue(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  tag text not null default '',
  created_at timestamptz not null default now()
);

-- Enable RLS on all tables
alter table public.departments enable row level security;
alter table public.doctors enable row level security;
alter table public.queue enable row level security;
alter table public.feedback enable row level security;

-- Helper function for staff/admin authorization (reads immutable app_metadata.role)
create or replace function public.is_hospital_staff()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('clinic_staff', 'admin', 'doctor', 'nurse');
$$;

-- Departments & Doctors policies
drop policy if exists "public_read_departments" on public.departments;
create policy "public_read_departments" on public.departments for select to anon, authenticated using (true);

drop policy if exists "staff_manage_departments" on public.departments;
create policy "staff_manage_departments" on public.departments for all to authenticated using (public.is_hospital_staff()) with check (public.is_hospital_staff());

drop policy if exists "public_read_doctors" on public.doctors;
create policy "public_read_doctors" on public.doctors for select to anon, authenticated using (true);

drop policy if exists "staff_manage_doctors" on public.doctors;
create policy "staff_manage_doctors" on public.doctors for all to authenticated using (public.is_hospital_staff()) with check (public.is_hospital_staff());

-- Queue policies
drop policy if exists "public_read_queue" on public.queue;
create policy "public_read_queue" on public.queue for select to anon, authenticated using (true);

drop policy if exists "public_checkin" on public.queue;
create policy "public_checkin"
  on public.queue for insert to anon, authenticated
  with check (
    status in ('triage', 'waiting')
    and called_at is null
    and completed_at is null
    and room is null
    and (user_id is null or user_id = auth.uid())
  );

-- Patients can trigger assistance_alert on their own ticket; staff can update everything
drop policy if exists "patient_assistance_update" on public.queue;
create policy "patient_assistance_update"
  on public.queue for update to authenticated
  using (user_id = auth.uid() or public.is_hospital_staff())
  with check (user_id = auth.uid() or public.is_hospital_staff());

-- Feedback policies
drop policy if exists "public_feedback_insert" on public.feedback;
create policy "public_feedback_insert" on public.feedback for insert to anon, authenticated with check (true);

drop policy if exists "staff_read_feedback" on public.feedback;
create policy "staff_read_feedback" on public.feedback for select to authenticated using (public.is_hospital_staff());

-- Atomic priority-aware call_next RPC
create or replace function public.call_next(
  p_department text default null,
  p_doctor_id text default null,
  p_room text default 'Cardio OPD 201'
)
returns public.queue
language plpgsql
security invoker
as $$
declare
  v_ticket public.queue;
begin
  if not public.is_hospital_staff() then
    raise exception 'Hospital staff permission required';
  end if;

  with next_row as (
    select id
    from public.queue
    where status in ('waiting', 'triage')
      and (p_department is null or department_id = p_department)
      and (p_doctor_id is null or doctor_id is null or doctor_id = p_doctor_id)
    order by
      case when status = 'waiting' then 0 else 1 end asc,
      case priority
        when 'urgent' then 1
        when 'senior' then 2
        when 'appointment' then 3
        else 4
      end asc,
      id asc
    limit 1
    for update skip locked
  )
  update public.queue q
  set
    status = 'in_service',
    called_at = now(),
    room = coalesce(nullif(trim(p_room), ''), 'Cardio OPD 201'),
    doctor_id = coalesce(q.doctor_id, p_doctor_id)
  from next_row
  where q.id = next_row.id
  returning q.* into v_ticket;

  return v_ticket;
end;
$$;

-- Enable Realtime on queue
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'queue'
  ) then
    alter publication supabase_realtime add table public.queue;
  end if;
end $$;
