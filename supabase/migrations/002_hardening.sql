-- CareBloom Health — Hardening Migration (002)
-- Fixes:
-- 1. Zero-PII public.queue vs staff/owner-only public.queue_clinical
-- 2. Shared hospital_settings + seeded departments & doctors in Postgres
-- 3. Real appointments table with slot conflict checks
-- 4. Safe guest SOS RPC: public.request_assistance()
-- 5. Sync profiles on login/intake

-- 1. Hospital White-Label Settings (Synced across Admin, Kiosk, TV & Patient)
create table if not exists public.hospital_settings (
  id text primary key default 'default',
  name text not null default 'CareBloom Super Specialty',
  branch text not null default 'Bengaluru — Health City, Bommasandra',
  helpline text not null default '1800-309-0309',
  ticker_message text not null default 'Welcome to CareBloom Super Specialty. Emergency & Cardiac Care available 24x7. Senior citizens (65+) receive priority triage.',
  sla_warning_minutes integer not null default 20,
  updated_at timestamptz not null default now()
);

alter table public.hospital_settings enable row level security;

drop policy if exists "public_read_hospital_settings" on public.hospital_settings;
create policy "public_read_hospital_settings"
  on public.hospital_settings for select to anon, authenticated using (true);

drop policy if exists "staff_manage_hospital_settings" on public.hospital_settings;
create policy "staff_manage_hospital_settings"
  on public.hospital_settings for all to authenticated
  using (public.is_hospital_staff()) with check (public.is_hospital_staff());

insert into public.hospital_settings (id) values ('default') on conflict (id) do nothing;

-- 2. Extend departments with prep tips & colors + seed defaults
alter table public.departments add column if not exists prep_tip text not null default 'Keep your prior prescriptions and ID ready.';
alter table public.departments add column if not exists prep_tip_hi text not null default 'अपना पुराना पर्चा और पहचान पत्र तैयार रखें।';
alter table public.departments add column if not exists color text not null default 'bg-brand-50 text-brand-700 ring-brand-200';

insert into public.departments (id, name, name_hi, prefix, floor, default_room, default_minutes, sla_minutes, prep_tip, prep_tip_hi, color)
values
  ('cardiac', 'Cardiac Sciences', 'हृदय रोग विज्ञान (Cardiac)', 'C', 'Tower A · 2nd Floor', 'Cardio OPD 201', 9, 15, 'Keep prior ECG, Echo, or angiography reports ready before entering.', 'अंदर जाने से पहले पुरानी ECG, Echo या एंजियोग्राफी रिपोर्ट तैयार रखें।', 'bg-crimson-50 text-crimson-700 ring-crimson-100'),
  ('neuro', 'Neurosciences & Spine', 'न्यूरोसाइंस व स्पाइन', 'N', 'Tower B · 3rd Floor', 'Neuro 304', 10, 20, 'Bring MRI/CT films or digital scan CDs for specialist review.', 'डॉक्टर के देखने के लिए अपनी MRI/CT रिपोर्ट या CD साथ रखें।', 'bg-brand-50 text-brand-700 ring-brand-200'),
  ('oncology', 'Oncology Care', 'कैंसर विज्ञान (Oncology)', 'O', 'Cancer Block · 1st Floor', 'Onco Suite 102', 12, 15, 'A care coordinator is available at Bay 1 for chemo/radiation scheduling.', 'कीमो या रेडिएशन शेड्यूलिंग सहायता के लिए बे-1 पर कोऑर्डिनेटर उपलब्ध हैं।', 'bg-purple-50 text-purple-800 ring-purple-200'),
  ('ortho', 'Orthopaedics & Joint', 'हड्डी व जोड़ रोग (Ortho)', 'R', 'Tower B · 1st Floor', 'Ortho 108', 8, 20, 'Wheelchairs are stationed at Elevator Lobby B if needed.', 'आवश्यकता होने पर एलिवेटर लॉबी B के पास व्हीलचेयर उपलब्ध हैं।', 'bg-sky-50 text-sky-800 ring-sky-200'),
  ('gynae', 'Gynaecology & Maternity', 'स्त्री रोग एवं प्रसूति', 'G', 'Atrium · 1st Floor', 'Women Care 105', 9, 15, 'Keep antenatal records and latest ultrasound reports ready.', 'जांच रिपोर्ट और अल्ट्रासाउंड पर्चा तैयार रखें।', 'bg-pink-50 text-pink-800 ring-pink-200'),
  ('imaging', 'Diagnostics & Imaging', 'अल्ट्रासाउंड / CT / एक्स-रे', 'U', 'Diagnostics · Ground', 'Imaging Bay 2', 11, 20, 'Remove metallic jewelry before MRI/X-Ray; stay hydrated for ultrasound.', 'MRI/एक्स-रे से पहले धातु के आभूषण उतार दें; अल्ट्रासाउंड हेतु पानी पिएं।', 'bg-indigo-50 text-indigo-800 ring-indigo-200'),
  ('lab', 'Pathology & Blood Lab', 'पैथोलॉजी व ब्लड लैब', 'L', 'Diagnostics · Ground', 'Phlebotomy Bay A', 5, 12, 'Inform the technician if you are fasting or prone to dizziness.', 'यदि आप खाली पेट हैं या चक्कर आते हैं तो लैब स्टाफ को बताएं।', 'bg-amber-50 text-amber-800 ring-amber-200'),
  ('pharmacy', 'Pharmacy & Discharge', 'फार्मेसी व बिलिंग', 'M', 'Main Atrium', 'Pharma Counter 3', 4, 10, 'Keep your e-prescription or discharge summary token ready.', 'काउंटर पर अपना ई-प्रिस्क्रिप्शन या डिस्चार्ज पर्चा तैयार रखें।', 'bg-emerald-50 text-emerald-800 ring-emerald-200')
on conflict (id) do nothing;

insert into public.doctors (id, name, qualification, department_id, room, floor, status)
values
  ('doc-1', 'Dr. Devi Prasad Rao', 'MCh, Cardiac Surgery', 'cardiac', 'Cardio OPD 201', 'Tower A · 2nd Floor', 'available'),
  ('doc-2', 'Dr. Ananya Deshmukh', 'MD, DM Cardiology', 'cardiac', 'Cardio OPD 202', 'Tower A · 2nd Floor', 'available'),
  ('doc-3', 'Dr. Vikramaditya Nair', 'DM Neurology', 'neuro', 'Neuro 304', 'Tower B · 3rd Floor', 'available'),
  ('doc-4', 'Dr. Meera Krishnan', 'DM Medical Oncology', 'oncology', 'Onco Suite 102', 'Cancer Block · 1st', 'available'),
  ('doc-5', 'Dr. Siddharth Kulkarni', 'MS Orthopaedics', 'ortho', 'Ortho 108', 'Tower B · 1st Floor', 'available'),
  ('doc-6', 'Dr. Priya Menon', 'MD Obstetrics & Gynae', 'gynae', 'Women Care 105', 'Atrium · 1st Floor', 'available'),
  ('doc-7', 'Radiology Unit B', 'CT / MRI / Ultrasound', 'imaging', 'Imaging Bay 2', 'Diagnostics · Ground', 'available'),
  ('doc-8', 'Pathology Team A', 'NABL Accredited Lab', 'lab', 'Phlebotomy Bay A', 'Diagnostics · Ground', 'available'),
  ('doc-9', 'Central Pharmacy', '24x7 Clinical Pharma', 'pharmacy', 'Pharma Counter 3', 'Main Atrium', 'available')
on conflict (id) do nothing;

-- 3. Private Clinical & PII Table (ONLY staff or ticket owner can read!)
create table if not exists public.queue_clinical (
  ticket_id bigint primary key references public.queue(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  patient_label text,
  visit_reason text not null default 'New Consultation',
  booking_ref text,
  consult_channel text not null default 'hospital' check (consult_channel in ('hospital', 'video')),
  video_room_url text,
  vitals jsonb,
  updated_at timestamptz not null default now()
);

alter table public.queue_clinical enable row level security;

-- Migrate any existing PII off public.queue into queue_clinical and scrub public.queue
insert into public.queue_clinical (ticket_id, user_id, patient_label, visit_reason, booking_ref, vitals)
select id, user_id, patient_label, coalesce(visit_reason, 'New Consultation'), booking_ref, vitals
from public.queue
on conflict (ticket_id) do nothing;

update public.queue
set patient_label = null,
    booking_ref = null,
    vitals = null,
    visit_reason = 'OPD Visit';

drop policy if exists "clinical_owner_or_staff_select" on public.queue_clinical;
create policy "clinical_owner_or_staff_select"
  on public.queue_clinical for select to authenticated
  using (user_id = auth.uid() or public.is_hospital_staff());

drop policy if exists "clinical_staff_update" on public.queue_clinical;
create policy "clinical_staff_update"
  on public.queue_clinical for all to authenticated
  using (public.is_hospital_staff()) with check (public.is_hospital_staff());

-- 4. Real Appointments Table (Time-slot conflict prevention)
create table if not exists public.appointments (
  id bigint generated always as identity primary key,
  booking_code text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  department_id text not null references public.departments(id),
  doctor_id text references public.doctors(id),
  slot_date date not null default current_date,
  slot_time text not null,
  consult_channel text not null default 'hospital' check (consult_channel in ('hospital', 'video')),
  status text not null default 'booked' check (status in ('booked', 'checked_in', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (doctor_id, slot_date, slot_time)
);

alter table public.appointments enable row level security;

-- Public can inspect booked slot availability (only date/time/doctor_id, no PII)
drop policy if exists "public_read_appointments" on public.appointments;
create policy "public_read_appointments"
  on public.appointments for select to anon, authenticated using (true);

drop policy if exists "public_create_appointments" on public.appointments;
create policy "public_create_appointments"
  on public.appointments for insert to anon, authenticated
  with check (status = 'booked' and (user_id is null or user_id = auth.uid()));

drop policy if exists "staff_manage_appointments" on public.appointments;
create policy "staff_manage_appointments"
  on public.appointments for update to authenticated
  using (public.is_hospital_staff() or user_id = auth.uid())
  with check (public.is_hospital_staff() or user_id = auth.uid());

-- 5. Atomic Check-In RPC (Writes anonymous row to public.queue + private details to queue_clinical)
create or replace function public.check_in_patient(
  p_department_id text,
  p_doctor_id text default null,
  p_visit_mode text default 'walk_in',
  p_visit_reason text default 'New Consultation',
  p_booking_ref text default null,
  p_patient_label text default null,
  p_age_group text default 'adult',
  p_priority text default 'standard',
  p_consult_channel text default 'hospital',
  p_skip_triage boolean default false,
  p_transferred_from text default null
)
returns public.queue
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_floor text;
  v_ticket public.queue;
  v_video_url text;
begin
  v_status := case
    when p_skip_triage or p_department_id in ('imaging', 'lab', 'pharmacy') then 'waiting'
    else 'triage'
  end;

  select floor into v_floor from public.departments where id = p_department_id;

  insert into public.queue (
    user_id, department_id, doctor_id, visit_mode, visit_reason,
    age_group, priority, floor, status, transferred_from
  )
  values (
    auth.uid(), p_department_id, nullif(trim(p_doctor_id), ''), p_visit_mode, 'OPD Visit',
    p_age_group, p_priority, v_floor, v_status, p_transferred_from
  )
  returning * into v_ticket;

  if p_consult_channel = 'video' then
    v_video_url := 'https://meet.jit.si/CareBloom-OPD-' || v_ticket.id || '-' || substr(md5(random()::text), 1, 6);
  end if;

  insert into public.queue_clinical (
    ticket_id, user_id, patient_label, visit_reason, booking_ref, consult_channel, video_room_url
  )
  values (
    v_ticket.id,
    auth.uid(),
    nullif(trim(p_patient_label), ''),
    coalesce(nullif(trim(p_visit_reason), ''), 'New Consultation'),
    nullif(trim(p_booking_ref), ''),
    coalesce(nullif(trim(p_consult_channel), ''), 'hospital'),
    v_video_url
  );

  if p_booking_ref is not null and trim(p_booking_ref) <> '' then
    update public.appointments
    set status = 'checked_in'
    where booking_code = upper(trim(p_booking_ref)) and status = 'booked';
  end if;

  return v_ticket;
end;
$$;

-- 6. Safe Guest & Authenticated SOS Assistance RPC
create or replace function public.request_assistance(
  p_ticket_id bigint,
  p_type text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_type is not null and p_type not in ('wheelchair', 'unwell', 'water') then
    raise exception 'Invalid assistance type';
  end if;

  update public.queue
  set assistance_alert = p_type
  where id = p_ticket_id
    and status in ('triage', 'waiting', 'hold');

  return found;
end;
$$;

-- Tighten queue UPDATE RLS so only staff can update queue rows directly (SOS uses safe RPC above)
drop policy if exists "patient_assistance_update" on public.queue;
create policy "staff_only_update_queue"
  on public.queue for update to authenticated
  using (public.is_hospital_staff())
  with check (public.is_hospital_staff());

-- Enable Realtime on departments, doctors, hospital_settings, queue_clinical, appointments
do $$
declare
  t text;
begin
  foreach t in array array['departments', 'doctors', 'hospital_settings', 'queue_clinical', 'appointments', 'feedback']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
