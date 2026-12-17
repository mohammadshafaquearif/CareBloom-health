import type { Language, MedicalRecord } from './types'

export interface TriageSuggestion {
  departmentId: string
  departmentName: string
  urgency: 'routine' | 'priority' | 'emergency'
  summary: string
  prepAdvice: string
  source: 'gemini' | 'smart-rules'
}

export interface ReportExplanation {
  plainSummary: string
  abnormalHighlights: string[]
  questionsForDoctor: string[]
  source: 'gemini' | 'smart-rules'
}

export interface OpsAiSummary {
  headline: string
  actions: string[]
  source: 'gemini' | 'smart-rules'
}

function localSymptomFallback(symptoms: string, lang: Language): TriageSuggestion {
  const s = symptoms.toLowerCase()
  const hi = lang === 'hi'

  if (/(chest|heart|bp|palpitation|breath|seena|dil|ghabrahat)/.test(s)) {
    const emergency = /(severe|crushing|faint|sweat|tez dard|behosh)/.test(s)
    return {
      departmentId: 'cardiac',
      departmentName: 'Cardiac Sciences',
      urgency: emergency ? 'emergency' : 'priority',
      summary: hi
        ? 'लक्षणों के आधार पर हृदय रोग (Cardiac Sciences) विभाग में जांच की सलाह दी जाती है।'
        : 'Based on your symptoms, Cardiac Sciences is the recommended specialty for evaluation.',
      prepAdvice: hi
        ? 'पिछली ECG, Echo या ब्लड प्रेशर की रिपोर्ट साथ रखें।'
        : 'Keep any prior ECG, Echo, or blood pressure logs ready before consultation.',
      source: 'smart-rules',
    }
  }
  if (/(head|migraine|dizzy|seizure|spine|nerve|numb|sar dard|chakkar)/.test(s)) {
    return {
      departmentId: 'neuro',
      departmentName: 'Neurosciences & Spine',
      urgency: 'priority',
      summary: hi
        ? 'सिरदर्द, चक्कर या नसों से जुड़े लक्षणों के लिए Neurosciences विभाग उपयुक्त है।'
        : 'Neurosciences & Spine specialists evaluate headaches, dizziness, nerve numbness, and spine symptoms.',
      prepAdvice: hi
        ? 'यदि पुरानी MRI या CT स्कैन रिपोर्ट है तो साथ लाएँ।'
        : 'Bring any previous MRI/CT scan films or CDs if available.',
      source: 'smart-rules',
    }
  }
  if (/(knee|joint|bone|back pain|fracture|shoulder|ghutne|haddi|kamar)/.test(s)) {
    return {
      departmentId: 'ortho',
      departmentName: 'Orthopaedics & Joint',
      urgency: 'routine',
      summary: hi
        ? 'जोड़ों, हड्डी या कमर दर्द की जांच के लिए Orthopaedics विभाग चुनें।'
        : 'Orthopaedics & Joint Care handles joint pain, sports injuries, and musculoskeletal evaluations.',
      prepAdvice: hi
        ? 'यदि चलने में कठिनाई हो तो व्हीलचेयर सहायता का विकल्प चुनें।'
        : 'Request wheelchair assistance on your tracker if walking is uncomfortable.',
      source: 'smart-rules',
    }
  }
  if (/(pregnan|period|pcos|gynae|maternity|mahila)/.test(s)) {
    return {
      departmentId: 'gynae',
      departmentName: 'Gynaecology & Maternity',
      urgency: 'routine',
      summary: hi
        ? 'महिला स्वास्थ्य एवं प्रसूति परामर्श के लिए Gynaecology विभाग चुनें।'
        : 'Gynaecology & Maternity is the right department for women health and antenatal care.',
      prepAdvice: hi ? 'अंतिम अल्ट्रासाउंड और जांच पर्चा साथ रखें।' : 'Keep recent ultrasound and antenatal records handy.',
      source: 'smart-rules',
    }
  }
  if (/(x-ray|xray|ultrasound|mri|ct scan|sonography)/.test(s)) {
    return {
      departmentId: 'imaging',
      departmentName: 'Diagnostics & Imaging',
      urgency: 'routine',
      summary: hi
        ? 'स्कैन या इमेजिंग के लिए Diagnostics & Imaging यूनिट चुनें।'
        : 'Diagnostics & Imaging handles Ultrasound, X-Ray, CT, and MRI appointments.',
      prepAdvice: hi ? 'अपना डॉक्टर का लिखा पर्चा साथ रखें।' : 'Carry your physician imaging requisition order.',
      source: 'smart-rules',
    }
  }
  if (/(blood|sugar|thyroid|cbc|hba1c|test|lab|khoon)/.test(s)) {
    return {
      departmentId: 'lab',
      departmentName: 'Pathology & Blood Lab',
      urgency: 'routine',
      summary: hi
        ? 'रक्त या पैथोलॉजी जांच के लिए Pathology & Blood Lab चुनें।'
        : 'Pathology & Blood Lab processes fasting panels, CBC, HbA1c, and thyroid tests.',
      prepAdvice: hi ? 'खाली पेट टेस्ट के लिए लैब स्टाफ को बताएं।' : 'Inform the phlebotomist if you are fasting.',
      source: 'smart-rules',
    }
  }

  return {
    departmentId: 'cardiac',
    departmentName: 'Cardiac Sciences',
    urgency: 'routine',
    summary: hi
      ? 'विस्तृत जांच के लिए हमारे विशेषज्ञ डॉक्टर से OPD परामर्श बुक करें।'
      : 'Consult with an outpatient specialist for a complete clinical evaluation.',
    prepAdvice: hi ? 'अपनी वर्तमान दवाओं की सूची साथ रखें।' : 'Keep your current medication list ready.',
    source: 'smart-rules',
  }
}

export async function analyzeSymptomsWithAi(symptoms: string, lang: Language): Promise<TriageSuggestion> {
  try {
    const resp = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task: 'triage', symptoms, lang }),
    })
    if (resp.ok) {
      const json = (await resp.json()) as { mode?: string; data?: Partial<TriageSuggestion> }
      if (json.mode === 'gemini' && json.data?.departmentId) {
        return {
          departmentId: json.data.departmentId,
          departmentName: json.data.departmentName ?? json.data.departmentId,
          urgency: json.data.urgency ?? 'routine',
          summary: json.data.summary ?? '',
          prepAdvice: json.data.prepAdvice ?? '',
          source: 'gemini',
        }
      }
    }
  } catch {
    /* fallback cleanly on local dev or offline */
  }
  return localSymptomFallback(symptoms, lang)
}

export async function explainMedicalRecordWithAi(
  record: MedicalRecord,
  lang: Language,
): Promise<ReportExplanation> {
  try {
    const resp = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        task: 'explain_report',
        lang,
        record: {
          doctorName: record.doctorName,
          diagnosis: record.diagnosis,
          clinicalNotes: record.clinicalNotes,
          prescriptions: record.prescriptions,
          labResults: record.labResults,
        },
      }),
    })
    if (resp.ok) {
      const json = (await resp.json()) as { mode?: string; data?: Partial<ReportExplanation> }
      if (json.mode === 'gemini' && json.data?.plainSummary) {
        return {
          plainSummary: json.data.plainSummary,
          abnormalHighlights: json.data.abnormalHighlights ?? [],
          questionsForDoctor: json.data.questionsForDoctor ?? [],
          source: 'gemini',
        }
      }
    }
  } catch {
    /* fallback */
  }

  const abnormal = record.labResults.filter((l) => l.status !== 'normal')
  const hi = lang === 'hi'
  return {
    plainSummary: hi
      ? `${record.doctorName} ने "${record.diagnosis}" के लिए परामर्श दिया है। ${
          abnormal.length
            ? `लैब रिपोर्ट में ${abnormal.length} मान सामान्य सीमा से बाहर हैं, जिन्हें डॉक्टर के निर्देशानुसार मॉनिटर करना ज़रूरी है।`
            : 'आपके सभी प्रमुख लैब मान सामान्य सीमा के भीतर हैं।'
        }`
      : `${record.doctorName} documented "${record.diagnosis}". ${
          abnormal.length
            ? `${abnormal.length} lab parameter(s) are outside the standard reference range and should be monitored with your prescribed regimen.`
            : 'All recorded lab parameters in this report are within the normal reference range.'
        }`,
    abnormalHighlights: abnormal.length
      ? abnormal.map((l) => `${l.test}: ${l.value} (${l.status.toUpperCase()} vs normal ${l.range})`)
      : [hi ? 'कोई असामान्य लैब मान नहीं मिला।' : 'No out-of-range lab parameters flagged.'],
    questionsForDoctor: hi
      ? [
          'क्या मुझे अगली विज़िट से पहले कोई टेस्ट दोबारा करवाना है?',
          'दवाइयों के साथ खान-पान या व्यायाम में क्या बदलाव करना चाहिए?',
        ]
      : [
          'Should any blood test be repeated before my follow-up visit?',
          'Are there specific diet or activity adjustments to pair with these medications?',
        ],
    source: 'smart-rules',
  }
}

export interface ConciergeReply {
  answer: string
  suggestedRoute?: string
  source: 'gemini' | 'smart-rules'
}

export async function askHospitalConcierge(params: {
  question: string
  lang: Language
  hospitalContext: string
}): Promise<ConciergeReply> {
  const { question, lang, hospitalContext } = params
  const hi = lang === 'hi'
  const q = question.toLowerCase()

  if (/(chest pain|heart attack|stroke|unconscious|bleeding|seizure|breathe|breathless|emergency|emergency desk|बेहोश|सांस|सीने में दर्द)/.test(q)) {
    return {
      answer: hi
        ? 'आपातकालीन लक्षण होने पर कृपया तुरंत 24x7 हेल्पलाइन 1800-309-0309 पर कॉल करें या मुख्य ग्राउंड फ्लोर के इमरजेंसी और ट्रॉमा विभाग में सीधे जाएँ।'
        : 'If you are experiencing urgent or emergency symptoms, please call our 24x7 Emergency Helpline 1800-309-0309 immediately or proceed straight to Ground Floor Emergency & Trauma.',
      suggestedRoute: '/navigate?to=er',
      source: 'smart-rules',
    }
  }

  try {
    const resp = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task: 'concierge', question, lang, hospitalContext }),
    })
    if (resp.ok) {
      const json = (await resp.json()) as { mode?: string; data?: { answer?: string; suggestedRoute?: string } }
      if (json.mode === 'gemini' && json.data?.answer) {
        return {
          answer: json.data.answer,
          suggestedRoute: json.data.suggestedRoute,
          source: 'gemini',
        }
      }
    }
  } catch {
    /* fall through to deterministic grounded concierge fallback */
  }

  if (/(hour|time|open|timing|कब खुलता|समय)/.test(q)) {
    return {
      answer: hi
        ? 'OPD परामर्श सुबह 9:00 से शाम 6:00 बजे तक चलता है। इमरजेंसी, कार्डियक ट्रॉमा, 3T MRI और फार्मेसी 24x7 खुले हैं।'
        : 'OPD consultations run 9:00 AM – 6:00 PM (Mon–Sat). Emergency & Trauma, 24x7 Pharmacy, and Express Lab operate round the clock.',
      suggestedRoute: '/check-in',
      source: 'smart-rules',
    }
  }
  if (/(map|where|floor|room|way|wheelchair|lift|cafeteria|रूम|मंजिल|रास्ता|व्हीलचेयर)/.test(q)) {
    return {
      answer: hi
        ? 'अंदर का रास्ता, लिफ्ट, कैफेटेरिया और व्हीलचेयर-फ्रेंडली रूट देखने के लिए हमारा इंटरैक्टिव हॉस्पिटल मैप खोलें।'
        : 'Use our Interactive Hospital Wayfinder to view floor locations, elevator routes, cafeteria, washrooms, and wheelchair-step-free directions.',
      suggestedRoute: '/navigate',
      source: 'smart-rules',
    }
  }
  if (/(lab|blood|mri|xray|scan|pharmacy|report|दवा|फार्मेसी|रिपोर्ट|जांच)/.test(q)) {
    return {
      answer: hi
        ? 'पैथोलॉजी लैब (Bay A) और 3T MRI/CT इमेजिंग ग्राउंड फ्लोर पर हैं, और मुख्य फार्मेसी मेन एट्रियम (Counter 3) में 24x7 खुली है। पुरानी रिपोर्ट हेल्थ वॉल्ट में देखें।'
        : 'Pathology Lab (Bay A) & 3T MRI Imaging are on the Ground Floor Diagnostics Wing; 24x7 Pharmacy is at Main Atrium Counter 3. Digital reports sync to Health Vault.',
      suggestedRoute: '/my-visits',
      source: 'smart-rules',
    }
  }
  if (/(token|wait|queue|turn|status|नंबर|टोकन|इंतज़ार)/.test(q)) {
    return {
      answer: hi
        ? 'अपना लाइव टोकन स्टेटस और अनुमानित प्रतीक्षा समय देखने के लिए लाइव टीवी बोर्ड या अपना ट्रैकर लिंक खोलें।'
        : 'You can track your exact queue position, estimated wait range, and live cabin calls directly on your OPD Tracker or Lobby TV Board.',
      suggestedRoute: '/display',
      source: 'smart-rules',
    }
  }

  return {
    answer: hi
      ? 'मैं अपॉइंटमेंट बुकिंग, डॉक्टर खोजने, लैब/फार्मेसी जानकारी और अंदर के रास्ते में मदद कर सकता हूँ। कृपया ध्यान दें कि मैं चिकित्सीय सलाह नहीं देता।'
      : 'I can help you find specialists, book an OPD token, check live queue status, navigate hospital floors, or open your Health Vault. (Administrative assistance only — consult a physician for medical advice.)',
    suggestedRoute: '/doctors',
    source: 'smart-rules',
  }
}

export async function generateOpsInsightsWithAi(ops: {
  waiting: number
  triageCount: number
  inService: number
  slaBreaches: number
  avgWait: number | null
  deptBreakdown: Array<{ name: string; waiting: number; slaMinutes: number }>
}): Promise<OpsAiSummary> {
  try {
    const resp = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task: 'ops_summary', ops }),
    })
    if (resp.ok) {
      const json = (await resp.json()) as { mode?: string; data?: Partial<OpsAiSummary> }
      if (json.mode === 'gemini' && json.data?.headline) {
        return {
          headline: json.data.headline,
          actions: json.data.actions ?? [],
          source: 'gemini',
        }
      }
    }
  } catch {
    /* fallback */
  }

  const busiest = [...ops.deptBreakdown].sort((a, b) => b.waiting - a.waiting)[0]
  const actions: string[] = []
  if (ops.slaBreaches > 0) {
    actions.push(`${ops.slaBreaches} token(s) are exceeding SLA target — prioritize oldest waiting tokens immediately.`)
  }
  if (ops.triageCount >= 3) {
    actions.push(`Nurse Vitals Station has ${ops.triageCount} pending patients — allocate a second triage nurse temporarily.`)
  }
  if (busiest && busiest.waiting >= 3) {
    actions.push(`Highest queue load is in ${busiest.name} (${busiest.waiting} waiting). Consider opening an overflow cabin.`)
  }
  if (!actions.length) {
    actions.push('All Centers of Excellence are operating smoothly within target SLA windows.')
  }

  return {
    headline:
      ops.slaBreaches > 0
        ? `Attention needed: ${ops.slaBreaches} SLA breach(es) across ${ops.waiting} waiting patients.`
        : `Operations healthy: ${ops.waiting} waiting, ${ops.inService} in consultation.`,
    actions,
    source: 'smart-rules',
  }
}
