import type { Language } from './types'

export const COPY: Record<
  Language,
  {
    checkinTitle: string
    checkinSub: string
    walkInTab: string
    appointmentTab: string
    bookingRefLabel: string
    bookingRefPlaceholder: string
    chooseDepartment: string
    chooseDoctor: string
    anyDoctor: string
    chooseReason: string
    chooseAge: string
    prioritySenior: string
    optionalInitials: string
    checkinBtn: string
    checkingIn: string
    privacyNote: string
    alreadyIn: string
    yourTicketIs: string
    trackBtn: string
    notMe: string
    yourTurn: string
    headTo: string
    gotIt: string
    peopleAhead: string
    personAhead: string
    estWait: string
    youreNext: string
    movingUp: string
    dynamicNote: string
    onHold: string
    triageActive: string
    wrapUpHint: string
    agePlayTitle: string
    seniorModeBadge: string
    prepTipTitle: string
    rateVisit: string
    rateThanks: string
  }
> = {
  en: {
    checkinTitle: 'Book Your Appointment & OPD Check-In',
    checkinSub: 'Consult a specialist doctor, check in with an appointment ID, or generate a walk-in OPD token.',
    walkInTab: 'Consult Doctor / Walk-In',
    appointmentTab: 'Booked Appointment Check-In',
    bookingRefLabel: 'Appointment / UHID Reference (Sample: NH-4021)',
    bookingRefPlaceholder: 'Enter Appointment ID e.g. NH-4021',
    chooseDepartment: '1. Select Medical Specialty / Department',
    chooseDoctor: '2. Consult Doctor / Unit',
    anyDoctor: 'First Available Specialist Doctor',
    chooseReason: 'Reason for Visit',
    chooseAge: '3. Patient Age Category (Customizes Wait Screen)',
    prioritySenior: 'Priority Care (Senior Citizen 65+, Wheelchair, Cardiac/Emergency)',
    optionalInitials: 'Patient Name / Initials (Optional)',
    checkinBtn: 'Confirm Appointment & Get OPD Token',
    checkingIn: 'Generating OPD token…',
    privacyNote: 'Zero-PII Privacy: only minimal visit details needed for OPD room routing.',
    alreadyIn: 'Active OPD token found on this device',
    yourTicketIs: 'Your OPD token is',
    trackBtn: 'Open Live Patient Tracker',
    notMe: 'Book or check in for another family member',
    yourTurn: 'Your Consultation Turn Has Arrived',
    headTo: 'Please proceed to',
    gotIt: 'Acknowledge',
    peopleAhead: 'patients ahead in queue',
    personAhead: 'patient ahead in queue',
    estWait: 'min estimated wait',
    youreNext: 'You are next. Please wait near the consultation suite.',
    movingUp: 'Moving up the OPD queue',
    dynamicNote: 'Wait estimate updates live based on current doctor consultation pace.',
    onHold: 'Your token is currently on hold. Please speak with the OPD reception desk.',
    triageActive: 'Please visit Nurse Vitals Station 1 for quick BP & SpO₂ screening.',
    wrapUpHint: 'Almost your turn — wait activities will pause automatically when called.',
    agePlayTitle: 'While You Wait — Calm Activities',
    seniorModeBadge: 'Senior Citizen High-Contrast Mode Active',
    prepTipTitle: 'Preparation Before Consultation',
    rateVisit: 'How was your OPD consultation & waiting experience?',
    rateThanks: 'Thank you for your feedback. Wishing you a speedy recovery.',
  },
  hi: {
    checkinTitle: 'अपॉइंटमेंट बुक करें और OPD चेक-इन',
    checkinSub: 'विशेषज्ञ डॉक्टर से परामर्श लें, बुक्ड अपॉइंटमेंट चेक-इन करें या नया OPD टोकन बनाएँ।',
    walkInTab: 'डॉक्टर से मिलें / वॉक-इन',
    appointmentTab: 'बुक्ड अपॉइंटमेंट चेक-इन',
    bookingRefLabel: 'अपॉइंटमेंट / UHID नंबर (उदाहरण: NH-4021)',
    bookingRefPlaceholder: 'जैसे NH-4021 दर्ज करें',
    chooseDepartment: '1. चिकित्सा विभाग चुनें',
    chooseDoctor: '2. विशेषज्ञ डॉक्टर चुनें',
    anyDoctor: 'पहला उपलब्ध विशेषज्ञ डॉक्टर',
    chooseReason: 'परामर्श का कारण',
    chooseAge: '3. मरीज़ का आयु वर्ग चुनें',
    prioritySenior: 'प्राथमिकता सहायता (वरिष्ठ नागरिक 65+, व्हीलचेयर, हृदय/आपात स्थिति)',
    optionalInitials: 'मरीज़ का नाम / शुरुआती अक्षर (वैकल्पिक)',
    checkinBtn: 'अपॉइंटमेंट कन्फ़र्म करें व टोकन पाएँ',
    checkingIn: 'टोकन बन रहा है…',
    privacyNote: 'पूर्ण गोपनीयता: केवल OPD रूम मार्गदर्शन के लिए आवश्यक जानकारी।',
    alreadyIn: 'इस फ़ोन पर सक्रिय OPD टोकन मौजूद है',
    yourTicketIs: 'आपका OPD टोकन नंबर है',
    trackBtn: 'लाइव ट्रैकर खोलें',
    notMe: 'परिवार के अन्य सदस्य के लिए बुक करें',
    yourTurn: 'आपकी बारी आ गई है',
    headTo: 'कृपया यहाँ पहुँचें:',
    gotIt: 'ठीक है',
    peopleAhead: 'मरीज़ आपसे आगे हैं',
    personAhead: 'मरीज़ आपसे आगे है',
    estWait: 'मिनट अनुमानित प्रतीक्षा',
    youreNext: 'अगला नंबर आपका है। कृपया डॉक्टर के कमरे के पास आ जाएँ।',
    movingUp: 'OPD कतार आगे बढ़ रही है',
    dynamicNote: 'प्रतीक्षा समय वर्तमान डॉक्टर परामर्श गति से अपने आप अपडेट होता है।',
    onHold: 'आपका टोकन होल्ड पर है। कृपया OPD रिसेप्शन डेस्क पर संपर्क करें।',
    triageActive: 'कृपया वाइटल्स जांच (BP/SpO₂) के लिए नर्स स्टेशन 1 पर जाएँ।',
    wrapUpHint: 'आपकी बारी आने वाली है — कॉल होते ही गतिविधियाँ अपने आप रुक जाएँगी।',
    agePlayTitle: 'प्रतीक्षा के दौरान शांत गतिविधियाँ',
    seniorModeBadge: 'वरिष्ठ नागरिक हाई-कंट्रास्ट मोड चालू है',
    prepTipTitle: 'परामर्श से पहले तैयारी',
    rateVisit: 'आपका अस्पताल और परामर्श अनुभव कैसा रहा?',
    rateThanks: 'आपके सुझाव के लिए धन्यवाद। आपके शीघ्र स्वस्थ होने की कामना।',
  },
}
