-- CareBloom Health — Longitudinal EHR, UHID & Medical Reports Migration (003)
-- Run this in Supabase Dashboard -> SQL Editor

-- 1. Add AIIMS-style Lifetime UHID & Family Member Profiles to public.profiles
alter table public.profiles add column if not exists uhid text unique;
alter table public.profiles add column if not exists family_members jsonb not null default '[]'::jsonb;

update public.profiles
set uhid = 'CB-' || upper(substr(replace(id::text, '-', ''), 1, 6))
where uhid is null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, uhid)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    'CB-' || upper(substr(replace(new.id::text, '-', ''), 1, 6))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- 2. Longitudinal Medical Records (e-Prescriptions + Lab Reports with Abnormal Flags)
create table if not exists public.medical_records (
  id bigint generated always as identity primary key,
  ticket_id bigint references public.queue(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  uhid text,
  department_id text not null default 'cardiac',
  doctor_name text not null,
  diagnosis text not null,
  clinical_notes text not null default '',
  prescriptions jsonb not null default '[]'::jsonb,
  lab_results jsonb not null default '[]'::jsonb,
  follow_up_days integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_medical_records_user on public.medical_records (user_id, created_at desc);

alter table public.medical_records enable row level security;

drop policy if exists "ehr_owner_or_staff_select" on public.medical_records;
create policy "ehr_owner_or_staff_select"
  on public.medical_records for select to authenticated
  using (user_id = auth.uid() or public.is_hospital_staff());

drop policy if exists "ehr_staff_insert" on public.medical_records;
create policy "ehr_staff_insert"
  on public.medical_records for insert to authenticated
  with check (public.is_hospital_staff() or user_id = auth.uid());

drop policy if exists "ehr_staff_update" on public.medical_records;
create policy "ehr_staff_update"
  on public.medical_records for update to authenticated
  using (public.is_hospital_staff())
  with check (public.is_hospital_staff());

-- Enable Realtime on medical_records
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'medical_records'
  ) then
    alter publication supabase_realtime add table public.medical_records;
  end if;
end $$;
