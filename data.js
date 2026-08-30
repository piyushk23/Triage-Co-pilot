// PatientTriage.ai — Simulated patient dataset
// 25 patients: baseline queue with scripted "hero" cases for demo

const NOW = Date.now();
const MIN = 60 * 1000;

// Vital sign ranges (age-calibrated) — used for abnormality detection
const VITAL_RANGES = {
  adult: {  // 18-64
    hr: [60, 100], rr: [12, 20], sbp: [90, 140], spo2: [95, 100], temp: [36.1, 37.8], pain: [0, 10]
  },
  pediatric_toddler: {  // 1-5
    hr: [80, 130], rr: [22, 34], sbp: [80, 110], spo2: [95, 100], temp: [36.4, 37.5], pain: [0, 10]
  },
  pediatric_child: {  // 6-12
    hr: [70, 110], rr: [18, 30], sbp: [85, 120], spo2: [95, 100], temp: [36.1, 37.5], pain: [0, 10]
  },
  geriatric: {  // 65+
    hr: [55, 95], rr: [12, 20], sbp: [95, 145], spo2: [93, 100], temp: [35.8, 37.8], pain: [0, 10]
  }
};

function ageGroup(age) {
  if (age <= 5) return 'pediatric_toddler';
  if (age <= 12) return 'pediatric_child';
  if (age >= 65) return 'geriatric';
  return 'adult';
}

function vitalStatus(vital, value, age) {
  if (value == null) return 'unknown';
  const range = VITAL_RANGES[ageGroup(age)][vital];
  if (!range) return 'normal';
  const [lo, hi] = range;
  if (value < lo * 0.85 || value > hi * 1.2) return 'critical';
  if (value < lo || value > hi) return 'abnormal';
  return 'normal';
}

// ============ THE 25 PATIENTS ============
const PATIENTS = [
  // ====== HERO CASES (scripted demo moments) ======
  {
    id: 'P-10847',
    mrn: 'MRN-284719',
    name: 'Margaret Chen',
    age: 68, sex: 'F',
    arrivedAt: NOW - 8 * MIN,
    hasHistory: true,
    chief: 'Indigestion, feeling off since this morning',
    vitals: { hr: 96, rr: 20, sbp: 148, sbpDiff: 22, spo2: 96, temp: 36.9, pain: 4 },
    observations: ['Diaphoresis', 'Pale appearance', 'Mild anxiety', 'BP differs between arms'],
    history: ['Hypertension (2018)', 'Type 2 diabetes (2020)', 'Statin therapy'],
    medications: ['Metformin 1000mg BID', 'Lisinopril 20mg', 'Atorvastatin 40mg'],
    allergies: ['Penicillin — hives'],
    esiAI: 2,
    esiRule: 3,
    confidence: 76,
    reasoning: {
      summary: 'Presentation is atypical but consistent with acute coronary syndrome in older women. Silent MI risk elevated by age, sex, diabetes history, BP arm differential, and diaphoresis despite mild self-reported pain.',
      factors: [
        { name: 'Atypical MI risk (age + sex + diabetes)', weight: 0.32, direction: 'up' },
        { name: 'BP differential between arms (22 mmHg)', weight: 0.24, direction: 'up' },
        { name: 'Diaphoresis + pallor (observed)', weight: 0.18, direction: 'up' },
        { name: 'Vitals mostly within range for age', weight: 0.14, direction: 'down' },
        { name: 'Self-reported pain low (4/10)', weight: 0.12, direction: 'down' }
      ],
      escalated: true,
      escalationReason: 'Rule-based score was ESI-3. AI escalated to ESI-2 due to under-reporting risk pattern in geriatric female with cardiac risk factors.',
      uncertainty: 'ECG not yet obtained. Troponin pending. Would raise confidence significantly.'
    },
    tags: ['geri', 'esc'],
    demoNote: 'silent-mi'
  },
  {
    id: 'P-10851',
    mrn: 'MRN-991103',
    name: 'Liam Torres',
    age: 3, sex: 'M',
    arrivedAt: NOW - 12 * MIN,
    hasHistory: true,
    chief: 'Fever + lethargy, not drinking fluids since yesterday',
    vitals: { hr: 148, rr: 36, sbp: 88, spo2: 97, temp: 38.9, pain: null },
    observations: ['Lethargic — decreased responsiveness', 'Dry mucous membranes', 'Capillary refill 3s', 'Mother reports "not himself"'],
    history: ['Full vaccination schedule', 'Prior ear infection (Dec 2024)'],
    medications: [],
    allergies: ['None known'],
    esiAI: 2,
    esiRule: 4,
    confidence: 88,
    reasoning: {
      summary: 'Pediatric-calibrated model. Adult scoring would classify as ESI-4 (fever, stable). In a 3-year-old, fever + lethargy + dehydration signs + tachycardia beyond pediatric range indicates potential sepsis or serious bacterial infection.',
      factors: [
        { name: 'Age-adjusted tachycardia (HR 148 in toddler)', weight: 0.28, direction: 'up' },
        { name: 'Altered mental status (lethargy)', weight: 0.26, direction: 'up' },
        { name: 'Dehydration signs (dry mucosa, cap refill)', weight: 0.20, direction: 'up' },
        { name: 'Fever 38.9°C (weight varies by age)', weight: 0.14, direction: 'up' },
        { name: 'Parental "gestalt" flag', weight: 0.12, direction: 'up' }
      ],
      escalated: true,
      escalationReason: 'Rule-based (adult-calibrated) would return ESI-4. Pediatric model escalated 2 levels due to age + AMS + dehydration pattern.',
      uncertainty: 'Weight not yet recorded — needed for accurate fluid/med dosing.'
    },
    tags: ['pedi', 'esc'],
    demoNote: 'pediatric-fever'
  },
  {
    id: 'P-10855',
    mrn: 'MRN-556201',
    name: 'Robert Hayes',
    age: 54, sex: 'M',
    arrivedAt: NOW - 18 * MIN,
    hasHistory: true,
    chief: 'Stomach pain, "just came to get checked"',
    vitals: { hr: 118, rr: 22, sbp: 152, spo2: 98, temp: 37.2, pain: 4 },
    observations: ['Guarded posture', 'Diaphoresis', 'Rigid abdomen on palpation', 'Reluctant to move'],
    history: ['No prior hospitalizations', 'Occasional NSAID use (self-reported)'],
    medications: ['Ibuprofen PRN'],
    allergies: ['None known'],
    esiAI: 2,
    esiRule: 3,
    confidence: 71,
    reasoning: {
      summary: 'Self-reported pain (4/10) is inconsistent with objective findings: significant tachycardia, hypertension, diaphoresis, and rigid abdomen. Under-reporting pattern flagged — patient population (middle-aged male construction worker) shows 3.2× higher stoic-reporter rate. Recommend treating as high-acuity abdomen.',
      factors: [
        { name: 'Objective vitals suggest severe pain (HR 118, BP 152)', weight: 0.30, direction: 'up' },
        { name: 'Rigid abdomen (surgical abdomen concern)', weight: 0.28, direction: 'up' },
        { name: 'Under-reporter pattern flagged (demographic + presentation)', weight: 0.22, direction: 'up' },
        { name: 'Diaphoresis + guarding', weight: 0.14, direction: 'up' },
        { name: 'Self-reported pain 4/10', weight: 0.06, direction: 'down' }
      ],
      escalated: true,
      escalationReason: 'AI detected mismatch between self-report and objective signs. Escalated one level.',
      uncertainty: 'No prior imaging or labs available. History depth is limited to self-report.'
    },
    tags: ['esc', 'alert'],
    demoNote: 'under-reporter'
  },
  {
    id: 'P-10859',
    mrn: null,
    name: 'Jane Doe',
    displayName: 'Unidentified — Female ~40s',
    age: 42, sex: 'F',
    arrivedAt: NOW - 4 * MIN,
    hasHistory: false,
    chief: 'Found disoriented at bus stop, unclear complaint',
    vitals: { hr: 104, rr: 18, sbp: 128, spo2: 97, temp: 37.4, pain: null },
    observations: ['Disoriented to time', 'Unable to provide medical history', 'No ID or belongings', 'Cooperative but confused'],
    history: [],
    medications: [],
    allergies: ['UNKNOWN — no history available'],
    esiAI: 2,
    esiRule: null,
    confidence: 54,
    reasoning: {
      summary: 'Insufficient data for confident scoring. Altered mental status without known cause is a mandatory escalation trigger. Recommend physician assessment within 10 minutes and rapid workup (glucose, CT head, tox screen).',
      factors: [
        { name: 'Altered mental status (unknown baseline)', weight: 0.42, direction: 'up' },
        { name: 'No prior history available', weight: 0.28, direction: 'up' },
        { name: 'Vitals suggestive but not definitive', weight: 0.18, direction: 'up' },
        { name: 'No obvious external injury', weight: 0.12, direction: 'down' }
      ],
      escalated: true,
      escalationReason: 'Low confidence + AMS + zero-history → mandatory escalation per safety protocol. Would have been ESI-3 with full history.',
      uncertainty: 'No medical history. No baseline mental status. No medications known. Confidence will rise substantially with glucose check + informant contact.'
    },
    tags: ['nohistory', 'alert', 'esc'],
    demoNote: 'zero-history'
  },
  {
    id: 'P-10843',
    mrn: 'MRN-773392',
    name: 'Elena Vasquez',
    age: 27, sex: 'F',
    arrivedAt: NOW - 42 * MIN,
    hasHistory: true,
    chief: 'Migraine, requesting pain medication',
    vitals: { hr: 88, rr: 16, sbp: 122, spo2: 98, temp: 36.8, pain: 7 },
    // Deteriorating: vitals worsening on re-check
    vitalsInitial: { hr: 74, rr: 14, sbp: 118, spo2: 99, temp: 36.7, pain: 6 },
    observations: ['Photophobia', 'Vomited once in waiting area (new)', 'Now reports "worst headache of life"'],
    history: ['Migraine (chronic)', 'On sumatriptan PRN'],
    medications: ['Sumatriptan 50mg PRN', 'OCP'],
    allergies: ['None known'],
    esiAI: 2,
    esiAIInitial: 4,
    esiRule: 4,
    confidence: 82,
    reasoning: {
      summary: 'Initial ESI-4 assessment based on chronic migraine history. Deterioration detected on re-check: HR ↑14, new vomiting, "worst headache" descriptor now used. Pattern suggests possible SAH — recommend immediate physician review and imaging.',
      factors: [
        { name: '"Worst headache of life" (thunderclap risk)', weight: 0.34, direction: 'up' },
        { name: 'New vomiting', weight: 0.22, direction: 'up' },
        { name: 'HR trending up (74→88 in 42 min)', weight: 0.20, direction: 'up' },
        { name: 'On OCP (SAH risk factor)', weight: 0.14, direction: 'up' },
        { name: 'Known migraine history', weight: 0.10, direction: 'down' }
      ],
      escalated: true,
      escalationReason: 'Waiting-room deterioration triggered auto re-assessment. Escalated from ESI-4 to ESI-2.',
      uncertainty: 'Neuro exam not yet performed.'
    },
    tags: ['alert', 'esc'],
    deteriorating: true,
    demoNote: 'deteriorating'
  },

  // ====== ROUTINE / BASELINE CASES ======
  {
    id: 'P-10861', mrn: 'MRN-401882', name: 'Marcus Johnson',
    age: 34, sex: 'M', arrivedAt: NOW - 2 * MIN, hasHistory: true,
    chief: 'Laceration to left forearm from kitchen knife, ~4cm',
    vitals: { hr: 82, rr: 16, sbp: 128, spo2: 98, temp: 36.8, pain: 5 },
    observations: ['Bleeding controlled with direct pressure', 'Distal neurovascular intact', 'No foreign body visible'],
    history: ['Tetanus 2022'], medications: [], allergies: ['None known'],
    esiAI: 4, esiRule: 4, confidence: 92,
    reasoning: {
      summary: 'Isolated superficial-to-moderate laceration with controlled bleeding, intact distal function, and up-to-date tetanus. Standard suture/glue candidate.',
      factors: [
        { name: 'Bleeding controlled', weight: 0.32, direction: 'down' },
        { name: 'Distal neurovascular intact', weight: 0.28, direction: 'down' },
        { name: 'Vitals normal', weight: 0.22, direction: 'down' },
        { name: 'Wound size (4cm)', weight: 0.18, direction: 'up' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'Standard presentation. High confidence.'
    }, tags: []
  },
  {
    id: 'P-10863', mrn: 'MRN-118374', name: 'Aisha Patel',
    age: 8, sex: 'F', arrivedAt: NOW - 6 * MIN, hasHistory: true,
    chief: 'Fell off scooter, right wrist pain and swelling',
    vitals: { hr: 108, rr: 22, sbp: 102, spo2: 99, temp: 36.9, pain: 6 },
    observations: ['Obvious deformity right wrist', 'No open wound', 'Distal circulation intact', 'Parent present'],
    history: ['Full vaccination'], medications: [], allergies: ['None known'],
    esiAI: 3, esiRule: 3, confidence: 90,
    reasoning: {
      summary: 'Likely closed distal radius fracture. Neurovascularly intact. Requires imaging and orthopedic evaluation.',
      factors: [
        { name: 'Obvious deformity + trauma mechanism', weight: 0.38, direction: 'up' },
        { name: 'Neurovascular intact', weight: 0.28, direction: 'down' },
        { name: 'Pain 6/10 (age-appropriate)', weight: 0.20, direction: 'up' },
        { name: 'Vitals within pediatric range', weight: 0.14, direction: 'down' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'X-ray needed to confirm fracture.'
    }, tags: ['pedi']
  },
  {
    id: 'P-10865', mrn: 'MRN-882031', name: 'Kenji Yamamoto',
    age: 45, sex: 'M', arrivedAt: NOW - 1 * MIN, hasHistory: true,
    chief: 'Chest pain, crushing, radiating to left arm, onset 20 min ago',
    vitals: { hr: 108, rr: 24, sbp: 158, spo2: 94, temp: 36.9, pain: 9 },
    observations: ['Clutching chest', 'Diaphoresis', 'Grey pallor', 'Cool extremities'],
    history: ['Hyperlipidemia', 'Smoker 20pk/yr', 'Father died of MI at 52'],
    medications: ['Atorvastatin'], allergies: ['ASA — GI upset'],
    esiAI: 1, esiRule: 1, confidence: 96,
    reasoning: {
      summary: 'Classic acute MI presentation with multiple risk factors. Requires immediate resuscitation bed, ECG within 10 minutes, and STEMI protocol activation.',
      factors: [
        { name: 'Crushing chest pain + radiation', weight: 0.34, direction: 'up' },
        { name: 'Cardiac risk profile (smoker, FH, lipids)', weight: 0.24, direction: 'up' },
        { name: 'Diaphoresis + pallor', weight: 0.20, direction: 'up' },
        { name: 'SpO2 94% (mild hypoxia)', weight: 0.12, direction: 'up' },
        { name: 'Hypertension + tachycardia', weight: 0.10, direction: 'up' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'ECG in progress. Very high confidence in acuity level.'
    }, tags: ['alert']
  },
  {
    id: 'P-10842', mrn: 'MRN-227119', name: 'Sarah Kim',
    age: 29, sex: 'F', arrivedAt: NOW - 38 * MIN, hasHistory: true,
    chief: 'Ankle sprain, unable to bear weight',
    vitals: { hr: 78, rr: 14, sbp: 118, spo2: 99, temp: 36.7, pain: 4 },
    observations: ['Swelling lateral ankle', 'No deformity', 'Can weight-bear with support'],
    history: ['Previous ACL repair (contralateral)'], medications: [], allergies: ['None known'],
    esiAI: 4, esiRule: 4, confidence: 91,
    reasoning: {
      summary: 'Likely lateral ankle sprain. Ottawa criteria suggest X-ray may or may not be needed. Standard MSK workup.',
      factors: [
        { name: 'Isolated MSK injury', weight: 0.40, direction: 'down' },
        { name: 'Vitals normal', weight: 0.32, direction: 'down' },
        { name: 'Can partially weight-bear', weight: 0.18, direction: 'down' },
        { name: 'Localized swelling', weight: 0.10, direction: 'up' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'Low.'
    }, tags: []
  },
  {
    id: 'P-10840', mrn: 'MRN-334458', name: 'David Okafor',
    age: 71, sex: 'M', arrivedAt: NOW - 44 * MIN, hasHistory: true,
    chief: 'Weakness, "not feeling right" for 2 days',
    vitals: { hr: 92, rr: 18, sbp: 138, spo2: 95, temp: 37.1, pain: 2 },
    observations: ['Alert and oriented', 'Reports fatigue', 'Slight ankle edema'],
    history: ['CHF (NYHA II)', 'Atrial fib on Eliquis', 'CKD stage 3'],
    medications: ['Apixaban 5mg BID', 'Metoprolol 25mg', 'Furosemide 40mg'],
    allergies: ['Sulfa — rash'],
    esiAI: 3, esiRule: 3, confidence: 74,
    reasoning: {
      summary: 'Elderly patient with complex cardiac history presenting with vague symptoms. Age + multi-comorbidity + on anticoagulation warrants thorough workup. Not immediately unstable but low threshold for escalation.',
      factors: [
        { name: 'Multi-morbidity (CHF + AFib + CKD)', weight: 0.32, direction: 'up' },
        { name: 'On anticoagulation (bleed risk if trauma)', weight: 0.20, direction: 'up' },
        { name: 'Vague geriatric presentation ("not right")', weight: 0.20, direction: 'up' },
        { name: 'Vitals stable', weight: 0.18, direction: 'down' },
        { name: 'Mild ankle edema (may be baseline)', weight: 0.10, direction: 'up' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'Vague geriatric complaint always carries workup uncertainty. Labs + ECG will clarify.'
    }, tags: ['geri']
  },
  {
    id: 'P-10846', mrn: 'MRN-909177', name: 'Priya Sharma',
    age: 31, sex: 'F', arrivedAt: NOW - 22 * MIN, hasHistory: true,
    chief: 'Nausea, vomiting, 34 weeks pregnant',
    vitals: { hr: 96, rr: 18, sbp: 142, spo2: 98, temp: 36.9, pain: 3 },
    observations: ['Alert', 'Mild epigastric discomfort', 'No visual changes reported', 'Fetal movement normal per patient'],
    history: ['G2P1', 'Prior uncomplicated pregnancy', 'Prenatal care up to date'],
    medications: ['Prenatal vitamins'], allergies: ['None known'],
    esiAI: 2, esiRule: 3, confidence: 79,
    reasoning: {
      summary: 'Pregnant patient at 34 weeks with elevated BP + nausea + epigastric pain. Preeclampsia workup indicated. Escalated due to pregnancy-specific risk pattern.',
      factors: [
        { name: 'Preeclampsia symptom cluster', weight: 0.36, direction: 'up' },
        { name: 'BP 142 systolic in pregnancy', weight: 0.24, direction: 'up' },
        { name: '34 weeks gestation (peak PEC risk)', weight: 0.20, direction: 'up' },
        { name: 'Fetal movement normal (reassuring)', weight: 0.12, direction: 'down' },
        { name: 'No visual changes or headache', weight: 0.08, direction: 'down' }
      ],
      escalated: true,
      escalationReason: 'Rule-based scored ESI-3 (nausea in pregnancy). AI escalated for preeclampsia pattern.',
      uncertainty: 'Urine protein + platelets + LFTs needed.'
    }, tags: ['esc', 'alert']
  },
  {
    id: 'P-10848', mrn: null, name: 'John Doe',
    displayName: 'Unidentified — Male ~60s',
    age: 62, sex: 'M', arrivedAt: NOW - 16 * MIN, hasHistory: false,
    chief: 'Brought in by EMS — found intoxicated, minor head lac',
    vitals: { hr: 96, rr: 16, sbp: 152, spo2: 96, temp: 36.4, pain: null },
    observations: ['Intoxicated (odor of ETOH)', 'Small forehead laceration', 'GCS 14 (mild confusion)', 'No obvious other trauma'],
    history: [], medications: [], allergies: ['UNKNOWN'],
    esiAI: 3, esiRule: 4, confidence: 62,
    reasoning: {
      summary: 'Intoxication + head injury + zero history is a classic diagnostic pitfall. Cannot rely on mental status assessment while intoxicated. Recommend serial neuro checks and low threshold for CT head.',
      factors: [
        { name: 'Head trauma + confounded mental status', weight: 0.38, direction: 'up' },
        { name: 'No history available (bleed risk unknown)', weight: 0.24, direction: 'up' },
        { name: 'Vitals stable', weight: 0.18, direction: 'down' },
        { name: 'Mechanism unclear', weight: 0.20, direction: 'up' }
      ],
      escalated: true,
      escalationReason: 'Zero-history + head injury: escalated one level per safety protocol.',
      uncertainty: 'History unknown — is patient on anticoagulants? What was baseline mental status? CT strongly recommended.'
    }, tags: ['nohistory', 'esc']
  },
  {
    id: 'P-10850', mrn: 'MRN-661192', name: 'Tomás Rivera',
    age: 22, sex: 'M', arrivedAt: NOW - 14 * MIN, hasHistory: true,
    chief: 'Sore throat + fever x 3 days',
    vitals: { hr: 92, rr: 16, sbp: 118, spo2: 99, temp: 38.2, pain: 4 },
    observations: ['Erythematous pharynx', 'Tender cervical nodes', 'No stridor', 'Able to swallow'],
    history: [], medications: [], allergies: ['None known'],
    esiAI: 4, esiRule: 4, confidence: 89,
    reasoning: {
      summary: 'Classic pharyngitis presentation. No airway compromise. Standard workup (rapid strep, monospot).',
      factors: [
        { name: 'Localized infection, no airway threat', weight: 0.42, direction: 'down' },
        { name: 'Vitals near-normal', weight: 0.28, direction: 'down' },
        { name: 'Fever 38.2°C', weight: 0.20, direction: 'up' },
        { name: 'Able to swallow', weight: 0.10, direction: 'down' }
      ],
      escalated: false, escalationReason: null, uncertainty: 'Low.'
    }, tags: []
  },
  {
    id: 'P-10852', mrn: 'MRN-773990', name: 'Grace Wilson',
    age: 78, sex: 'F', arrivedAt: NOW - 26 * MIN, hasHistory: true,
    chief: 'Mechanical fall at home, hip pain, unable to walk',
    vitals: { hr: 88, rr: 18, sbp: 132, spo2: 97, temp: 36.7, pain: 7 },
    observations: ['Left leg shortened + externally rotated', 'Unable to weight bear', 'No head strike per patient'],
    history: ['Osteoporosis', 'HTN', 'Prior wrist fracture (2022)'],
    medications: ['Alendronate weekly', 'Amlodipine 5mg'], allergies: ['None known'],
    esiAI: 2, esiRule: 3, confidence: 87,
    reasoning: {
      summary: 'Classic hip fracture presentation in elderly patient. Time-to-surgery within 24h correlates with mortality — escalated for expedited workup.',
      factors: [
        { name: 'Classic hip fracture clinical signs', weight: 0.38, direction: 'up' },
        { name: 'Elderly + osteoporosis (high pretest prob)', weight: 0.24, direction: 'up' },
        { name: 'Time-to-surgery urgency (mortality risk)', weight: 0.20, direction: 'up' },
        { name: 'Vitals stable', weight: 0.10, direction: 'down' },
        { name: 'Head-strike ruled out', weight: 0.08, direction: 'down' }
      ],
      escalated: true,
      escalationReason: 'Rule-based ESI-3. Escalated for hip-fracture time-to-surgery urgency.',
      uncertainty: 'X-ray to confirm. Assess for other injuries.'
    }, tags: ['geri', 'esc']
  },
  {
    id: 'P-10854', mrn: 'MRN-448820', name: 'Nathan Brooks',
    age: 5, sex: 'M', arrivedAt: NOW - 20 * MIN, hasHistory: true,
    chief: 'Rash on arms and legs, itchy',
    vitals: { hr: 108, rr: 22, sbp: 96, spo2: 99, temp: 36.8, pain: null },
    observations: ['Diffuse maculopapular rash', 'No mucosal involvement', 'Playful, alert', 'No respiratory distress'],
    history: ['Peanut allergy (mild)', 'Ate a new granola bar 30min ago'],
    medications: [], allergies: ['Peanuts'],
    esiAI: 3, esiRule: 4, confidence: 81,
    reasoning: {
      summary: 'Possible mild allergic reaction. Currently no airway/circulatory compromise. Escalated one level due to known allergy history and recent exposure — must monitor for anaphylaxis progression.',
      factors: [
        { name: 'Known allergy + suspected exposure', weight: 0.34, direction: 'up' },
        { name: 'Skin-only involvement currently', weight: 0.28, direction: 'down' },
        { name: 'Pediatric monitoring buffer', weight: 0.18, direction: 'up' },
        { name: 'Vitals within pediatric range', weight: 0.20, direction: 'down' }
      ],
      escalated: true,
      escalationReason: 'Escalated one level for allergen-exposure surveillance (bias to escalate).',
      uncertainty: 'Progression to anaphylaxis possible — needs 2h observation.'
    }, tags: ['pedi', 'esc']
  },
  {
    id: 'P-10856', mrn: 'MRN-116677', name: 'Isabelle Rossi',
    age: 38, sex: 'F', arrivedAt: NOW - 32 * MIN, hasHistory: true,
    chief: 'Urinary burning + frequency x 2 days',
    vitals: { hr: 82, rr: 14, sbp: 116, spo2: 99, temp: 37.1, pain: 3 },
    observations: ['No CVA tenderness', 'Alert, well-appearing'],
    history: ['Recurrent UTI'], medications: ['Trimethoprim (last course 6mo ago)'],
    allergies: ['None known'],
    esiAI: 5, esiRule: 5, confidence: 93,
    reasoning: {
      summary: 'Uncomplicated UTI presentation. Fast-track candidate.',
      factors: [
        { name: 'Localized, self-limited symptoms', weight: 0.50, direction: 'down' },
        { name: 'No systemic signs', weight: 0.30, direction: 'down' },
        { name: 'Prior similar episodes', weight: 0.20, direction: 'down' }
      ],
      escalated: false, escalationReason: null, uncertainty: 'Low.'
    }, tags: []
  },
  {
    id: 'P-10858', mrn: 'MRN-993322', name: 'Anthony DiMarco',
    age: 47, sex: 'M', arrivedAt: NOW - 10 * MIN, hasHistory: true,
    chief: 'Back pain after lifting, sharp',
    vitals: { hr: 88, rr: 16, sbp: 138, spo2: 98, temp: 36.7, pain: 7 },
    observations: ['Antalgic gait', 'No neuro deficits', 'No saddle anesthesia', 'Bladder/bowel normal'],
    history: [], medications: [], allergies: ['None known'],
    esiAI: 4, esiRule: 4, confidence: 88,
    reasoning: {
      summary: 'Likely mechanical low back pain. No red flags for cauda equina. Standard MSK workup.',
      factors: [
        { name: 'No neurologic red flags', weight: 0.44, direction: 'down' },
        { name: 'Clear mechanism', weight: 0.24, direction: 'down' },
        { name: 'Pain 7/10', weight: 0.20, direction: 'up' },
        { name: 'Vitals normal', weight: 0.12, direction: 'down' }
      ],
      escalated: false, escalationReason: null, uncertainty: 'Low.'
    }, tags: []
  },
  {
    id: 'P-10860', mrn: 'MRN-554488', name: 'Rachel Adler',
    age: 19, sex: 'F', arrivedAt: NOW - 5 * MIN, hasHistory: true,
    chief: 'Anxiety, panic attack symptoms',
    vitals: { hr: 114, rr: 24, sbp: 128, spo2: 99, temp: 36.6, pain: null },
    observations: ['Hyperventilating', 'Tearful', 'Complete history obtained', 'No suicidal ideation on screening'],
    history: ['Anxiety disorder', 'Prior ED visits for same (3)'],
    medications: ['Sertraline 50mg', 'Lorazepam PRN'], allergies: ['None known'],
    esiAI: 3, esiRule: 3, confidence: 84,
    reasoning: {
      summary: 'Anxiety exacerbation, familiar pattern for patient. Rule out organic mimics (thyroid, arrhythmia). Standard evaluation.',
      factors: [
        { name: 'Consistent with prior anxiety pattern', weight: 0.32, direction: 'down' },
        { name: 'Tachycardia + tachypnea', weight: 0.28, direction: 'up' },
        { name: 'No SI screen positive', weight: 0.22, direction: 'down' },
        { name: 'Vitals otherwise stable', weight: 0.18, direction: 'down' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'ECG advisable to r/o SVT given HR 114.'
    }, tags: []
  },
  {
    id: 'P-10862', mrn: 'MRN-227700', name: 'William Foster',
    age: 82, sex: 'M', arrivedAt: NOW - 25 * MIN, hasHistory: true,
    chief: 'Family reports confusion different from baseline dementia',
    vitals: { hr: 88, rr: 20, sbp: 108, spo2: 94, temp: 37.9, pain: null },
    observations: ['More confused than baseline per daughter', 'Decreased oral intake x 2 days', 'Skin warm'],
    history: ['Alzheimer\'s (moderate)', 'BPH', 'Prior UTI 4mo ago (delirium presentation)'],
    medications: ['Donepezil 10mg', 'Tamsulosin 0.4mg'], allergies: ['None known'],
    esiAI: 2, esiRule: 3, confidence: 78,
    reasoning: {
      summary: 'Elderly patient with acute-on-chronic mental status change. Likely UTI/urosepsis given prior similar presentation, fever, elevated RR. Sepsis screen indicated.',
      factors: [
        { name: 'Acute AMS in elderly (delirium)', weight: 0.32, direction: 'up' },
        { name: 'Fever + tachypnea (sepsis screen positive)', weight: 0.28, direction: 'up' },
        { name: 'Prior UTI delirium pattern', weight: 0.18, direction: 'up' },
        { name: 'Borderline SBP 108', weight: 0.14, direction: 'up' },
        { name: 'Family reports change (informant)', weight: 0.08, direction: 'up' }
      ],
      escalated: true,
      escalationReason: 'Rule-based ESI-3. Escalated for sepsis pattern in geriatric patient with matching prior history.',
      uncertainty: 'Lactate + urinalysis + blood cultures needed.'
    }, tags: ['geri', 'esc']
  },
  {
    id: 'P-10844', mrn: 'MRN-991822', name: 'Chloe Bergman',
    age: 24, sex: 'F', arrivedAt: NOW - 34 * MIN, hasHistory: true,
    chief: 'Cough + wheeze, feels short of breath',
    vitals: { hr: 98, rr: 22, sbp: 118, spo2: 93, temp: 37.0, pain: null },
    observations: ['Audible wheeze', 'Speaking in short sentences', 'Accessory muscle use mild', 'Peak flow 60% predicted'],
    history: ['Asthma (moderate persistent)', 'Prior ED visits (2 in past year)'],
    medications: ['Fluticasone/salmeterol', 'Albuterol PRN'],
    allergies: ['None known'],
    esiAI: 2, esiRule: 2, confidence: 91,
    reasoning: {
      summary: 'Moderate asthma exacerbation. SpO2 93% with peak flow 60% and increased work of breathing requires bronchodilator + steroids promptly.',
      factors: [
        { name: 'SpO2 93% + accessory muscles', weight: 0.32, direction: 'up' },
        { name: 'Peak flow 60% predicted', weight: 0.24, direction: 'up' },
        { name: 'Prior ED visits (severity marker)', weight: 0.20, direction: 'up' },
        { name: 'Speaking short sentences', weight: 0.16, direction: 'up' },
        { name: 'HR 98 (mild sympathetic response)', weight: 0.08, direction: 'up' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'Peak flow response to first neb will refine assessment.'
    }, tags: ['alert']
  },
  {
    id: 'P-10864', mrn: 'MRN-223311', name: 'Benjamin Cole',
    age: 41, sex: 'M', arrivedAt: NOW - 8 * MIN, hasHistory: true,
    chief: 'Eye pain and redness after grinding metal at work',
    vitals: { hr: 78, rr: 14, sbp: 122, spo2: 99, temp: 36.7, pain: 6 },
    observations: ['Right eye tearing', 'No safety goggles worn', 'Visible foreign body suspected'],
    history: [], medications: [], allergies: ['None known'],
    esiAI: 3, esiRule: 3, confidence: 90,
    reasoning: {
      summary: 'Corneal foreign body — needs slit-lamp exam and removal. Not immediately vision-threatening but should not delay.',
      factors: [
        { name: 'Clear mechanism (metal grinding)', weight: 0.36, direction: 'up' },
        { name: 'Localized to eye', weight: 0.28, direction: 'down' },
        { name: 'Pain + tearing', weight: 0.20, direction: 'up' },
        { name: 'Vision not yet assessed', weight: 0.16, direction: 'up' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'Visual acuity + slit-lamp pending.'
    }, tags: []
  },
  {
    id: 'P-10866', mrn: 'MRN-882277', name: 'Mia Chen',
    age: 15, sex: 'F', arrivedAt: NOW - 3 * MIN, hasHistory: true,
    chief: 'Abdominal pain, right lower quadrant, worsening over 12h',
    vitals: { hr: 102, rr: 18, sbp: 112, spo2: 99, temp: 38.1, pain: 7 },
    observations: ['Guarding RLQ', 'Positive rebound', 'Anorexia x 1 day', 'Nausea, no vomiting'],
    history: ['LMP 2 weeks ago', 'Immunizations UTD'],
    medications: [], allergies: ['None known'],
    esiAI: 2, esiRule: 2, confidence: 89,
    reasoning: {
      summary: 'Classic appendicitis presentation. Requires surgical evaluation and imaging urgently.',
      factors: [
        { name: 'RLQ + rebound + anorexia + fever (Alvarado)', weight: 0.40, direction: 'up' },
        { name: 'Progressive worsening 12h', weight: 0.22, direction: 'up' },
        { name: 'Tachycardia + low-grade fever', weight: 0.18, direction: 'up' },
        { name: 'Age typical for appendicitis', weight: 0.12, direction: 'up' },
        { name: 'Pregnancy less likely (LMP recent)', weight: 0.08, direction: 'down' }
      ],
      escalated: false, escalationReason: null,
      uncertainty: 'β-hCG + imaging.'
    }, tags: ['alert']
  },
  {
    id: 'P-10841', mrn: 'MRN-882199', name: 'Oliver Bennett',
    age: 6, sex: 'M', arrivedAt: NOW - 40 * MIN, hasHistory: true,
    chief: 'Ear pain, tugging at ear',
    vitals: { hr: 96, rr: 20, sbp: 98, spo2: 99, temp: 37.6, pain: 3 },
    observations: ['Fussy but consolable', 'No airway compromise', 'Playing with sibling in waiting area'],
    history: ['Recurrent otitis'], medications: [], allergies: ['None known'],
    esiAI: 5, esiRule: 5, confidence: 92,
    reasoning: {
      summary: 'Likely otitis media. Well-appearing pediatric patient with self-limited condition. Fast-track candidate.',
      factors: [
        { name: 'Localized ear pain', weight: 0.42, direction: 'down' },
        { name: 'Well-appearing (playing)', weight: 0.32, direction: 'down' },
        { name: 'Vitals within pediatric range', weight: 0.16, direction: 'down' },
        { name: 'Recurrent pattern known', weight: 0.10, direction: 'down' }
      ],
      escalated: false, escalationReason: null, uncertainty: 'Low.'
    }, tags: ['pedi']
  },
  {
    id: 'P-10838', mrn: 'MRN-334455', name: 'Frank Whitmore',
    age: 73, sex: 'M', arrivedAt: NOW - 55 * MIN, hasHistory: true,
    chief: 'Med refill — ran out of BP medication',
    vitals: { hr: 76, rr: 14, sbp: 158, spo2: 97, temp: 36.6, pain: null },
    observations: ['Alert', 'Well-appearing', 'No acute complaints beyond medication access'],
    history: ['HTN', 'Hyperlipidemia'],
    medications: ['Lisinopril 20mg (out)', 'Atorvastatin 40mg'], allergies: ['None known'],
    esiAI: 5, esiRule: 5, confidence: 94,
    reasoning: {
      summary: 'Non-acute complaint. Should ideally be redirected to primary care but is here — fast-track/bridge prescription workflow.',
      factors: [
        { name: 'No acute medical issue', weight: 0.52, direction: 'down' },
        { name: 'Elevated BP but asymptomatic', weight: 0.24, direction: 'up' },
        { name: 'Well-appearing', weight: 0.24, direction: 'down' }
      ],
      escalated: false, escalationReason: null, uncertainty: 'Low.'
    }, tags: ['geri']
  }
];

// Utilities
function getWaitMinutes(patient, now = Date.now()) {
  return Math.floor((now - patient.arrivedAt) / MIN);
}

// ESI-based safe wait thresholds (minutes) — used for deterioration monitoring
const ESI_MAX_WAIT = {
  1: 0,   // immediate
  2: 10,  // <10 min
  3: 30,  // <30 min
  4: 60,  // <60 min
  5: 120  // <2h
};

function esiLabel(n) {
  return {
    1: 'Immediate', 2: 'Emergent', 3: 'Urgent', 4: 'Less Urgent', 5: 'Non-Urgent'
  }[n] || 'Unknown';
}

function esiColor(n) {
  return {
    1: 'esi-1', 2: 'esi-2', 3: 'esi-3', 4: 'esi-4', 5: 'esi-5'
  }[n];
}

// Expose globals
window.PATIENTS = PATIENTS;
window.VITAL_RANGES = VITAL_RANGES;
window.ESI_MAX_WAIT = ESI_MAX_WAIT;
window.ageGroup = ageGroup;
window.vitalStatus = vitalStatus;
window.getWaitMinutes = getWaitMinutes;
window.esiLabel = esiLabel;
window.esiColor = esiColor;