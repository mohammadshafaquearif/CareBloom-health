export interface HealthPackage {
  id: string
  name: string
  subtitle: string
  priceInr: number
  testsCount: number
  duration: string
  departmentId: string
  highlights: string[]
  recommendedFor: string
}

export interface HeroSlide {
  id: string
  badge: string
  title: string
  highlight: string
  subtitle: string
  ctaLabel: string
  ctaTo: string
  image: string
  caption: string
}

export interface SpecialtyDetail {
  departmentId: string
  headline: string
  annualConsults: string
  image: string
  procedures: string[]
  symptoms: string[]
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'campus',
    badge: 'CareBloom Health City · Bengaluru',
    title: 'Trusted Multispecialty Care.',
    highlight: 'Zero OPD Waiting Chaos.',
    subtitle:
      'Book appointments across 8 Centers of Excellence, consult senior specialists, and track live OPD room calls from your phone.',
    ctaLabel: 'Book Your Appointment',
    ctaTo: '/check-in',
    image: '/images/hero-campus.jpg',
    caption: 'Bommasandra Super-Specialty Atrium & Helpdesk',
  },
  {
    id: 'care-team',
    badge: 'Senior Specialists & Family OPD',
    title: 'Compassionate Doctors.',
    highlight: 'Personalised Clinical Attention.',
    subtitle:
      'Consult senior cardiologists, neurologists, and surgeons with transparent OPD wait times, nurse vitals screening, and video rooms.',
    ctaLabel: 'Consult a Doctor',
    ctaTo: '/doctors',
    image: '/images/hero-care-team.jpg',
    caption: 'Tower A OPD Consultation Suites',
  },
  {
    id: 'diagnostics',
    badge: '3T MRI, Cath Labs & NABL Pathology',
    title: 'Precision Diagnostics.',
    highlight: 'Reports Straight to Your Vault.',
    subtitle:
      'Same-hour digital lab reports, abnormal value alerts, and Gemini AI plain-language explanations stored securely under your UHID.',
    ctaLabel: 'Open Health Vault',
    ctaTo: '/my-visits',
    image: '/images/hero-diagnostics.jpg',
    caption: '3T MRI & High-Precision Diagnostic Wing',
  },
  {
    id: 'waiting-lounge',
    badge: 'Age-Adaptive Wait Care Innovation',
    title: 'Calm Waiting Lounges.',
    highlight: 'No More Counter Crowds.',
    subtitle:
      'Receive automated room alerts, request nurse wheelchair or water assistance in 1 tap, and stay relaxed with age-tailored wait activities.',
    ctaLabel: 'View Live Lobby TV',
    ctaTo: '/display',
    image: '/images/hero-waiting-lounge.jpg',
    caption: 'Sunlit Outpatient Lounge & Smart Token Display',
  },
]

export const HEALTH_PACKAGES: HealthPackage[] = [
  {
    id: 'pkg-heart',
    name: 'Comprehensive Cardiac Health Check',
    subtitle: 'Complete heart screening for adults & seniors',
    priceInr: 2499,
    testsCount: 42,
    duration: '~90 mins',
    departmentId: 'cardiac',
    recommendedFor: 'Adults 35+ & Family History',
    highlights: ['ECG & 2D Echocardiography', 'Lipid Profile & Fasting Sugar', 'hs-CRP & Cardiac Risk Markers', 'Cardiologist Review'],
  },
  {
    id: 'pkg-exec',
    name: 'Executive Full Body Preventive Check',
    subtitle: 'Head-to-toe annual screening with specialist review',
    priceInr: 3999,
    testsCount: 68,
    duration: '~2.5 hrs',
    departmentId: 'lab',
    recommendedFor: 'Working Professionals 25–55',
    highlights: ['CBC, Liver & Kidney Function', 'Thyroid (T3, T4, TSH) & HbA1c', 'Chest X-Ray & Ultrasound Abdomen', 'Physician Consultation'],
  },
  {
    id: 'pkg-senior',
    name: 'Senior Citizen Gold Wellness Package',
    subtitle: 'Priority queue checkup tailored for 55+ visitors',
    priceInr: 2999,
    testsCount: 54,
    duration: '~2 hrs (Priority)',
    departmentId: 'lab',
    recommendedFor: 'Senior Citizens 55+',
    highlights: ['Vitamin D, B12 & Calcium', 'ECG, Blood Sugar & Renal Panel', 'Bone & Joint Ortho Screening', 'Priority Nurse Escort'],
  },
  {
    id: 'pkg-women',
    name: 'Women Wellness & Gynae Screen',
    subtitle: 'Preventive hormonal, anaemia & gynae care',
    priceInr: 2199,
    testsCount: 38,
    duration: '~75 mins',
    departmentId: 'gynae',
    recommendedFor: 'Women 20–55 yrs',
    highlights: ['Thyroid, Iron & Ferritin Studies', 'Ultrasound Pelvis Screening', 'Calcium & Vitamin D3', 'Gynaecologist Consultation'],
  },
]

export const SPECIALTY_DETAILS: SpecialtyDetail[] = [
  {
    departmentId: 'cardiac',
    headline: 'Adult & Paediatric Cardiology, Interventional & Bypass Surgery',
    annualConsults: '3,40,000+ Consultations Annually',
    image: '/images/hero-care-team.jpg',
    procedures: ['Coronary Angiography & Angioplasty', '2D Echo & Stress TMT', 'Minimally Invasive Bypass (CABG)', 'Pacemaker & Electrophysiology'],
    symptoms: ['Chest Pain', 'Shortness of Breath', 'High BP', 'Palpitations'],
  },
  {
    departmentId: 'neuro',
    headline: 'Stroke ICU, Epilepsy, Spine Surgery & Neuro-Rehabilitation',
    annualConsults: '1,90,000+ Consultations Annually',
    image: '/images/hero-diagnostics.jpg',
    procedures: ['24x7 Acute Stroke Thrombolysis', 'Microscopic Spine Surgery', 'EEG & Nerve Conduction Study', 'Movement Disorder Clinic'],
    symptoms: ['Chronic Migraine', 'Back & Neck Pain', 'Dizziness', 'Seizures'],
  },
  {
    departmentId: 'oncology',
    headline: 'Medical, Surgical & Radiation Oncology with Precision Care',
    annualConsults: '1,45,000+ Consultations Annually',
    image: '/images/hero-campus.jpg',
    procedures: ['Day-Care Chemotherapy Suites', 'Targeted Immunotherapy', 'Robotic Onco-Surgery', 'Multidisciplinary Tumour Board'],
    symptoms: ['Biopsy Review', 'Second Opinion', 'Chemo Follow-up', 'Screening'],
  },
  {
    departmentId: 'ortho',
    headline: 'Robotic Joint Replacement, Sports Injury & Spine Rehab',
    annualConsults: '1,65,000+ Consultations Annually',
    image: '/images/hero-care-team.jpg',
    procedures: ['Robotic Knee & Hip Replacement', 'ACL Arthroscopy', 'Fracture & Trauma Care', 'Post-Op Physiotherapy'],
    symptoms: ['Knee Pain', 'Sports Injury', 'Arthritis', 'Joint Stiffness'],
  },
  {
    departmentId: 'gynae',
    headline: 'Maternity Suites, High-Risk Pregnancy & Laparoscopic Gynae',
    annualConsults: '1,20,000+ Consultations Annually',
    image: '/images/hero-waiting-lounge.jpg',
    procedures: ['Antenatal & Painless Delivery', 'Laparoscopic Gynae Surgery', 'PCOS & Fertility Clinic', 'Preventive Cancer Screening'],
    symptoms: ['Prenatal Care', 'PCOS', 'Routine Checkup', 'Wellness'],
  },
  {
    departmentId: 'imaging',
    headline: '3T MRI, 128-Slice CT, Digital X-Ray & 4D Ultrasound',
    annualConsults: '4,10,000+ Scans Annually',
    image: '/images/hero-diagnostics.jpg',
    procedures: ['Doppler & 4D Ultrasound', 'High-Res CT Angiography', 'Digital Mammography', 'Same-Hour Digital Reporting'],
    symptoms: ['Ultrasound', 'X-Ray', 'MRI Review', 'CT Scan'],
  },
  {
    departmentId: 'lab',
    headline: 'NABL-Accredited Pathology, Biochemistry & Molecular Lab',
    annualConsults: '8,50,000+ Lab Tests Annually',
    image: '/images/hero-diagnostics.jpg',
    procedures: ['Express 45-Min Blood Panels', 'Cardiac Biomarkers', 'Hormone & Vitamin Assays', 'Digital Report Sync'],
    symptoms: ['Blood Test', 'Diabetes Panel', 'Thyroid', 'Fever Panel'],
  },
  {
    departmentId: 'pharmacy',
    headline: '24x7 Clinical Pharmacy, Discharge Counseling & Refills',
    annualConsults: '5,20,000+ Prescriptions Annually',
    image: '/images/hero-campus.jpg',
    procedures: ['Verified E-Prescription Dispensing', 'Senior Medication Counseling', 'Cold-Chain Specialty Drugs', 'Express Counter Pickup'],
    symptoms: ['Medicine Pickup', 'Discharge Billing', 'Refill', 'Counseling'],
  },
]

export const DOCTOR_EXTRA: Record<string, { experience: string; languages: string; feeInr: number; photo?: string }> = {
  'doc-1': { experience: '24 yrs exp', languages: 'English, Hindi, Kannada', feeInr: 1200, photo: '/images/doc-1.jpg' },
  'doc-2': { experience: '14 yrs exp', languages: 'English, Hindi, Marathi', feeInr: 900, photo: '/images/doc-2.jpg' },
  'doc-3': { experience: '17 yrs exp', languages: 'English, Hindi, Malayalam', feeInr: 1000, photo: '/images/doc-3.jpg' },
  'doc-4': { experience: '15 yrs exp', languages: 'English, Hindi, Tamil', feeInr: 1100 },
  'doc-5': { experience: '16 yrs exp', languages: 'English, Hindi, Marathi', feeInr: 850 },
  'doc-6': { experience: '12 yrs exp', languages: 'English, Hindi, Malayalam', feeInr: 800 },
  'doc-7': { experience: '24x7 Unit', languages: 'English, Hindi', feeInr: 1500 },
  'doc-8': { experience: 'NABL Lab', languages: 'English, Hindi', feeInr: 500 },
  'doc-9': { experience: '24x7 Desk', languages: 'English, Hindi', feeInr: 0 },
}
