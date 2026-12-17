export type AgeGroup = 'youth' | 'adult' | 'senior'
export type Gender = 'Male' | 'Female' | 'Other'
export type Priority = 'standard' | 'appointment' | 'senior' | 'urgent'
export type Status = 'waiting' | 'triage' | 'in_service' | 'hold' | 'completed' | 'cancelled'
export type VisitMode = 'walk_in' | 'appointment'
export type ConsultChannel = 'hospital' | 'video'
export type AcuityLevel = 'green' | 'amber' | 'red'
export type AssistanceType = 'wheelchair' | 'unwell' | 'water'
export type Connection = 'connecting' | 'live' | 'offline' | 'demo'
export type Language = 'en' | 'hi'

export interface VisitorProfile {
  name: string
  age: number
  gender: Gender
  phone: string
  campus: string
  departmentId: string
  consultChannel: ConsultChannel
  ageGroup: AgeGroup
}

export interface HospitalConfig {
  name: string
  branch: string
  helpline: string
  tagline: string
  tickerMessage: string
  slaWarningMinutes: number
  allowZeroPiiMode: boolean
}

export interface Department {
  id: string
  name: string
  nameHi: string
  prefix: string
  floor: string
  defaultRoom: string
  defaultMinutes: number
  slaMinutes: number
  prepTip: string
  prepTipHi: string
  active: boolean
  color: string
}

export interface Doctor {
  id: string
  name: string
  qualification: string
  departmentId: string
  room: string
  floor: string
  status: 'available' | 'busy' | 'break'
}

export interface VitalsRecord {
  bp: string
  pulse: string
  spo2: string
  temp: string
  acuity: AcuityLevel
  recordedAt: string
}

export interface Feedback {
  ticketId: number
  rating: number
  tag: string
  createdAt: string
}

export interface PrescriptionItem {
  name: string
  dosage: string
  days: string
}

export interface LabResultItem {
  test: string
  value: string
  range: string
  status: 'normal' | 'high' | 'low'
}

export type CrowdLevel = 'Low' | 'Moderate' | 'High'
export type StaffRoleView = 'admin' | 'receptionist' | 'nurse' | 'doctor' | 'lab_pharmacy'

export interface QueueAuditLog {
  id: string
  ticketId: number
  action: string
  actor: string
  reason: string
  impactNote?: string
  timestamp: string
}

export interface CaregiverShareLink {
  ticketId: number
  token: string
  caregiverName: string
  expiresAt: string
  revoked: boolean
}

export interface WaitEstimateDetails {
  ahead: number
  minMinutes: number
  maxMinutes: number
  minutes: number
  crowdLevel: CrowdLevel
  reasons: string[]
  modelNote: string
}

export interface MedicalRecord {
  id: number
  ticketId: number | null
  userId?: string | null
  uhid?: string | null
  departmentId: string
  doctorName: string
  diagnosis: string
  clinicalNotes: string
  allergies?: string[]
  vaccinations?: string[]
  prescriptions: PrescriptionItem[]
  labResults: LabResultItem[]
  followUpDays: number | null
  createdAt: string
}

export interface FamilyMember {
  id: string
  name: string
  age: number
  relation: string
  gender: Gender
}

export interface AppointmentRecord {
  id?: number
  bookingCode: string
  departmentId: string
  doctorId: string | null
  slotDate: string
  slotTime: string
  consultChannel: ConsultChannel
  status: 'booked' | 'checked_in' | 'cancelled'
}

export interface Ticket {
  id: number
  userId?: string | null
  departmentId: string
  doctorId: string | null
  visitMode: VisitMode
  visitReason: string
  bookingRef: string | null
  patientLabel: string | null
  consultChannel: ConsultChannel
  videoRoomUrl: string | null
  age_group: AgeGroup
  priority: Priority
  room: string | null
  floor: string | null
  status: Status
  vitals: VitalsRecord | null
  assistanceAlert: AssistanceType | null
  transferredFrom: string | null
  created_at: string
  called_at: string | null
  completed_at: string | null
}

export const TIME_SLOTS = [
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
]

export const CAMPUSES = [
  'Bengaluru — Health City, Bommasandra',
  'Delhi NCR — Gurugram Super Specialty',
  'Kolkata — RN Tagore Heart Institute',
  'Jaipur — Multispecialty Campus',
  'Mumbai — SRCC & Cardiac Centre',
  'Ahmedabad — Multispecialty Hospital',
]

export const DEFAULT_HOSPITAL: HospitalConfig = {
  name: 'CareBloom Super Specialty',
  branch: CAMPUSES[0],
  helpline: '1800-309-0309',
  tagline: 'Less Waiting. More Healing. · Intelligent Patient Flow & Calm Waiting',
  tickerMessage:
    'Welcome to CareBloom Super Specialty. Emergency & Cardiac Care available 24x7. Senior citizens (65+) receive priority triage. Need wheelchair assistance? Tap Request Assistance on your phone.',
  slaWarningMinutes: 20,
  allowZeroPiiMode: true,
}

export const DEFAULT_DEPARTMENTS: Department[] = [
  {
    id: 'cardiac',
    name: 'Cardiac Sciences',
    nameHi: 'हृदय रोग विज्ञान (Cardiac)',
    prefix: 'C',
    floor: 'Tower A · 2nd Floor',
    defaultRoom: 'Cardio OPD 201',
    defaultMinutes: 9,
    slaMinutes: 15,
    prepTip: 'Keep prior ECG, Echo, or angiography reports ready before entering.',
    prepTipHi: 'अंदर जाने से पहले पुरानी ECG, Echo या एंजियोग्राफी रिपोर्ट तैयार रखें।',
    active: true,
    color: 'bg-crimson-50 text-crimson-700 ring-crimson-100',
  },
  {
    id: 'neuro',
    name: 'Neurosciences & Spine',
    nameHi: 'न्यूरोसाइंस व स्पाइन',
    prefix: 'N',
    floor: 'Tower B · 3rd Floor',
    defaultRoom: 'Neuro 304',
    defaultMinutes: 10,
    slaMinutes: 20,
    prepTip: 'Bring MRI/CT films or digital scan CDs for specialist review.',
    prepTipHi: 'डॉक्टर के देखने के लिए अपनी MRI/CT रिपोर्ट या CD साथ रखें।',
    active: true,
    color: 'bg-brand-50 text-brand-700 ring-brand-200',
  },
  {
    id: 'oncology',
    name: 'Oncology Care',
    nameHi: 'कैंसर विज्ञान (Oncology)',
    prefix: 'O',
    floor: 'Cancer Block · 1st Floor',
    defaultRoom: 'Onco Suite 102',
    defaultMinutes: 12,
    slaMinutes: 15,
    prepTip: 'A care coordinator is available at Bay 1 for chemo/radiation scheduling.',
    prepTipHi: 'कीमो या रेडिएशन शेड्यूलिंग सहायता के लिए बे-1 पर कोऑर्डिनेटर उपलब्ध हैं।',
    active: true,
    color: 'bg-purple-50 text-purple-800 ring-purple-200',
  },
  {
    id: 'ortho',
    name: 'Orthopaedics & Joint',
    nameHi: 'हड्डी व जोड़ रोग (Ortho)',
    prefix: 'R',
    floor: 'Tower B · 1st Floor',
    defaultRoom: 'Ortho 108',
    defaultMinutes: 8,
    slaMinutes: 20,
    prepTip: 'Wheelchairs are stationed at Elevator Lobby B if needed.',
    prepTipHi: 'आवश्यकता होने पर एलिवेटर लॉबी B के पास व्हीलचेयर उपलब्ध हैं।',
    active: true,
    color: 'bg-sky-50 text-sky-800 ring-sky-200',
  },
  {
    id: 'gynae',
    name: 'Gynaecology & Maternity',
    nameHi: 'स्त्री रोग एवं प्रसूति',
    prefix: 'G',
    floor: 'Atrium · 1st Floor',
    defaultRoom: 'Women Care 105',
    defaultMinutes: 9,
    slaMinutes: 15,
    prepTip: 'Keep antenatal records and latest ultrasound reports ready.',
    prepTipHi: 'जांच रिपोर्ट और अल्ट्रासाउंड पर्चा तैयार रखें।',
    active: true,
    color: 'bg-pink-50 text-pink-800 ring-pink-200',
  },
  {
    id: 'imaging',
    name: 'Diagnostics & Imaging',
    nameHi: 'अल्ट्रासाउंड / CT / एक्स-रे',
    prefix: 'U',
    floor: 'Diagnostics · Ground',
    defaultRoom: 'Imaging Bay 2',
    defaultMinutes: 11,
    slaMinutes: 20,
    prepTip: 'Remove metallic jewelry before MRI/X-Ray; stay hydrated for ultrasound.',
    prepTipHi: 'MRI/एक्स-रे से पहले धातु के आभूषण उतार दें; अल्ट्रासाउंड हेतु पानी पिएं।',
    active: true,
    color: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  },
  {
    id: 'lab',
    name: 'Pathology & Blood Lab',
    nameHi: 'पैथोलॉजी व ब्लड लैब',
    prefix: 'L',
    floor: 'Diagnostics · Ground',
    defaultRoom: 'Phlebotomy Bay A',
    defaultMinutes: 5,
    slaMinutes: 12,
    prepTip: 'Inform the technician if you are fasting or prone to dizziness.',
    prepTipHi: 'यदि आप खाली पेट हैं या चक्कर आते हैं तो लैब स्टाफ को बताएं।',
    active: true,
    color: 'bg-amber-50 text-amber-800 ring-amber-200',
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy & Discharge',
    nameHi: 'फार्मेसी व बिलिंग',
    prefix: 'M',
    floor: 'Main Atrium',
    defaultRoom: 'Pharma Counter 3',
    defaultMinutes: 4,
    slaMinutes: 10,
    prepTip: 'Keep your e-prescription or discharge summary token ready.',
    prepTipHi: 'काउंटर पर अपना ई-प्रिस्क्रिप्शन या डिस्चार्ज पर्चा तैयार रखें।',
    active: true,
    color: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  },
]

export const DEFAULT_DOCTORS: Doctor[] = [
  { id: 'doc-1', name: 'Dr. Devi Prasad Rao', qualification: 'MCh, Cardiac Surgery', departmentId: 'cardiac', room: 'Cardio OPD 201', floor: 'Tower A · 2nd Floor', status: 'available' },
  { id: 'doc-2', name: 'Dr. Ananya Deshmukh', qualification: 'MD, DM Cardiology', departmentId: 'cardiac', room: 'Cardio OPD 202', floor: 'Tower A · 2nd Floor', status: 'available' },
  { id: 'doc-3', name: 'Dr. Vikramaditya Nair', qualification: 'DM Neurology', departmentId: 'neuro', room: 'Neuro 304', floor: 'Tower B · 3rd Floor', status: 'available' },
  { id: 'doc-4', name: 'Dr. Meera Krishnan', qualification: 'DM Medical Oncology', departmentId: 'oncology', room: 'Onco Suite 102', floor: 'Cancer Block · 1st', status: 'available' },
  { id: 'doc-5', name: 'Dr. Siddharth Kulkarni', qualification: 'MS Orthopaedics', departmentId: 'ortho', room: 'Ortho 108', floor: 'Tower B · 1st Floor', status: 'available' },
  { id: 'doc-6', name: 'Dr. Priya Menon', qualification: 'MD Obstetrics & Gynae', departmentId: 'gynae', room: 'Women Care 105', floor: 'Atrium · 1st Floor', status: 'available' },
  { id: 'doc-7', name: 'Radiology Unit B', qualification: 'CT / MRI / Ultrasound', departmentId: 'imaging', room: 'Imaging Bay 2', floor: 'Diagnostics · Ground', status: 'available' },
  { id: 'doc-8', name: 'Pathology Team A', qualification: 'NABL Accredited Lab', departmentId: 'lab', room: 'Phlebotomy Bay A', floor: 'Diagnostics · Ground', status: 'available' },
  { id: 'doc-9', name: 'Central Pharmacy', qualification: '24x7 Clinical Pharma', departmentId: 'pharmacy', room: 'Pharma Counter 3', floor: 'Main Atrium', status: 'available' },
]

export const SAMPLE_BOOKINGS: Record<
  string,
  { departmentId: string; doctorId: string; age_group: AgeGroup; patientLabel: string; visitReason: string }
> = {
  'NH-4021': { departmentId: 'cardiac', doctorId: 'doc-2', age_group: 'senior', patientLabel: 'M.R.', visitReason: 'Post-Stent Follow-up' },
  'NH-4088': { departmentId: 'gynae', doctorId: 'doc-6', age_group: 'adult', patientLabel: 'A.S.', visitReason: 'Routine Consultation' },
  'NH-5102': { departmentId: 'neuro', doctorId: 'doc-3', age_group: 'youth', patientLabel: 'K.V.', visitReason: 'MRI Report Review' },
}

export function ageGroupFromAge(age: number): AgeGroup {
  if (age >= 55) return 'senior'
  if (age < 25) return 'youth'
  return 'adult'
}

export const AGE_GROUPS: Record<
  AgeGroup,
  { label: string; labelHi: string; range: string; hint: string; hintHi: string }
> = {
  youth: {
    label: 'Youth & Students',
    labelHi: 'युवा (25 से कम)',
    range: 'Under 25 yrs',
    hint: 'Tic-Tac-Toe AI, 8-Puzzle & Word Challenge',
    hintHi: 'टिक-टैक-टो AI, स्लाइडिंग पज़ल व वर्ड चैलेंज',
  },
  adult: {
    label: 'Adults',
    labelHi: 'वयस्क (25–54)',
    range: '25–54 yrs',
    hint: 'Tic-Tac-Toe AI, 4x4 Sudoku & Breathing',
    hintHi: 'टिक-टैक-टो AI, सुडोकू व बॉक्स ब्रीदिंग',
  },
  senior: {
    label: 'Senior Citizens',
    labelHi: 'वरिष्ठ नागरिक (55+)',
    range: '55+ yrs',
    hint: 'Large-button Tic-Tac-Toe, Pair Match & Calm Mode',
    hintHi: 'बड़े बटन टिक-टैक-टो और शांत मोड',
  },
}
