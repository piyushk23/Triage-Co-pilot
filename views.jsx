// PatientTriage.ai — Views (Intake wizard, Charge dashboard, Audit log)
const { useState: useStateV, useEffect: useEffectV, useMemo: useMemoV } = React;

// ============ INTAKE WIZARD ============
const COMMON_SYMPTOMS = [
  'Chest pain', 'Shortness of breath', 'Abdominal pain', 'Headache', 'Fever',
  'Nausea/vomiting', 'Dizziness', 'Back pain', 'Cough', 'Weakness',
  'Confusion', 'Bleeding', 'Trauma/injury', 'Rash', 'Anxiety'
];

const OBSERVATION_ITEMS = [
  { id: 'diaphoresis', label: 'Diaphoresis / sweating' },
  { id: 'pallor', label: 'Pale appearance' },
  { id: 'ams', label: 'Altered mental status' },
  { id: 'guarding', label: 'Guarded posture' },
  { id: 'accessory', label: 'Accessory muscle use' },
  { id: 'cyanosis', label: 'Cyanosis' },
  { id: 'stridor', label: 'Audible stridor / wheeze' },
  { id: 'lethargy', label: 'Lethargy (esp. pediatric)' },
  { id: 'anxiety', label: 'Marked anxiety' }
];

const IntakeView = ({ onSubmit }) => {
  const [step, setStep] = useStateV(1);
  const [identity, setIdentity] = useStateV({
    name: '', age: '', sex: 'F', mrn: '', firstTime: false
  });
  const [vitals, setVitals] = useStateV({
    hr: '', rr: '', sbp: '', spo2: '', temp: '', pain: ''
  });
  const [symptoms, setSymptoms] = useStateV({
    chief: '', selected: [], observations: [], note: ''
  });

  // Live AI recommendation preview
  const preview = useMemoV(() => computeRecommendation(identity, vitals, symptoms), [identity, vitals, symptoms]);

  const toggleSymptom = (s) => setSymptoms(prev => ({
    ...prev,
    selected: prev.selected.includes(s) ? prev.selected.filter(x => x !== s) : [...prev.selected, s]
  }));

  const toggleObs = (id) => setSymptoms(prev => ({
    ...prev,
    observations: prev.observations.includes(id) ? prev.observations.filter(x => x !== id) : [...prev.observations, id]
  }));

  return (
    <div className="intake-wrap">
      <div className="intake-steps">
        <div className={`intake-step ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`}>
          <div className="step-num">1</div><span>Identity & history</span>
        </div>
        <div className={`intake-step ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>
          <div className="step-num">2</div><span>Vitals</span>
        </div>
        <div className={`intake-step ${step === 3 ? 'active' : step > 3 ? 'done' : ''}`}>
          <div className="step-num">3</div><span>Symptoms & observations</span>
        </div>
      </div>

      <div className="intake-grid">
        <div className="intake-panel">
          {step === 1 && (
            <>
              <h3>Patient identity</h3>
              <p className="intake-desc">Search records or start a new chart. About half of walk-ins have no prior record — that's OK.</p>
              <div className="form-group">
                <label className="form-label">Search: name, MRN, or DOB</label>
                <input className="form-input" placeholder="Type to search hospital records…" />
              </div>
              <div style={{ padding: '10px 12px', background: 'var(--info-bg)', borderRadius: 5, fontSize: 12, color: 'var(--info)', marginBottom: 14 }}>
                No records found. Continuing with new chart · Consent to treatment: verbal, obtained
              </div>
              <div className="form-group field-row">
                <div>
                  <label className="form-label">Name (or "Unidentified")</label>
                  <input className="form-input" value={identity.name} onChange={e => setIdentity({ ...identity, name: e.target.value })} placeholder="Full name" />
                </div>
                <div>
                  <label className="form-label">Age</label>
                  <input className="form-input" type="number" value={identity.age} onChange={e => setIdentity({ ...identity, age: e.target.value })} placeholder="e.g. 42" />
                </div>
              </div>
              <div className="form-group field-row">
                <div>
                  <label className="form-label">Sex assigned at birth</label>
                  <select className="form-select" value={identity.sex} onChange={e => setIdentity({ ...identity, sex: e.target.value })}>
                    <option>F</option><option>M</option><option>Other/unknown</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">MRN (leave blank if unknown)</label>
                  <input className="form-input" value={identity.mrn} onChange={e => setIdentity({ ...identity, mrn: e.target.value })} placeholder="MRN-XXXXXX" />
                </div>
              </div>
              <label className="form-radio" style={{ marginTop: 8 }}>
                <input type="checkbox" checked={identity.firstTime} onChange={e => setIdentity({ ...identity, firstTime: e.target.checked })} />
                <div className="form-radio-body">
                  <div className="form-radio-title">First-time patient — no history available</div>
                  <div className="form-radio-desc">System will apply zero-history safety protocol.</div>
                </div>
              </label>
            </>
          )}
          {step === 2 && (
            <>
              <h3>Vital signs</h3>
              <p className="intake-desc">Enter what you have. Missing vitals show up as uncertainty in the recommendation.</p>
              <div className="form-group field-row-3">
                <div><label className="form-label">HR (bpm)</label>
                  <input className="form-input" type="number" value={vitals.hr} onChange={e => setVitals({ ...vitals, hr: e.target.value })} /></div>
                <div><label className="form-label">RR (/min)</label>
                  <input className="form-input" type="number" value={vitals.rr} onChange={e => setVitals({ ...vitals, rr: e.target.value })} /></div>
                <div><label className="form-label">SpO₂ (%)</label>
                  <input className="form-input" type="number" value={vitals.spo2} onChange={e => setVitals({ ...vitals, spo2: e.target.value })} /></div>
              </div>
              <div className="form-group field-row-3">
                <div><label className="form-label">SBP (mmHg)</label>
                  <input className="form-input" type="number" value={vitals.sbp} onChange={e => setVitals({ ...vitals, sbp: e.target.value })} /></div>
                <div><label className="form-label">Temp (°C)</label>
                  <input className="form-input" type="number" step="0.1" value={vitals.temp} onChange={e => setVitals({ ...vitals, temp: e.target.value })} /></div>
                <div><label className="form-label">Self-reported pain (0–10)</label>
                  <input className="form-input" type="number" min="0" max="10" value={vitals.pain} onChange={e => setVitals({ ...vitals, pain: e.target.value })} /></div>
              </div>
              {identity.age && identity.age <= 12 && (
                <div style={{ padding: '10px 12px', background: '#f0e6f7', borderRadius: 5, fontSize: 12, color: '#6a1b9a', marginTop: 8 }}>
                  <strong>Pediatric-calibrated ranges active</strong> — vital thresholds adjusted for age {identity.age}.
                </div>
              )}
              {identity.age && identity.age >= 65 && (
                <div style={{ padding: '10px 12px', background: '#e5f0f7', borderRadius: 5, fontSize: 12, color: '#0d47a1', marginTop: 8 }}>
                  <strong>Geriatric-calibrated ranges active</strong> — vital thresholds and vague-complaint weighting adjusted.
                </div>
              )}
            </>
          )}
          {step === 3 && (
            <>
              <h3>Chief complaint & observations</h3>
              <p className="intake-desc">Select what's visible — objective observations override under-reported pain.</p>
              <div className="form-group">
                <label className="form-label">Chief complaint (in patient's own words)</label>
                <textarea className="form-textarea" placeholder='e.g. "chest hurts when I breathe"'
                  value={symptoms.chief} onChange={e => setSymptoms({ ...symptoms, chief: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Symptom quick-pick</label>
                <div className="chip-select">
                  {COMMON_SYMPTOMS.map(s => (
                    <div key={s}
                      className={`chip ${symptoms.selected.includes(s) ? 'selected' : ''}`}
                      onClick={() => toggleSymptom(s)}>{s}</div>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Nurse observations</label>
                <div className="observation-list">
                  {OBSERVATION_ITEMS.map(o => (
                    <div key={o.id}
                      className={`observation-item ${symptoms.observations.includes(o.id) ? 'checked' : ''}`}
                      onClick={() => toggleObs(o.id)}>
                      <div className="obs-check">
                        {symptoms.observations.includes(o.id) && <Icon name="check" size={11} />}
                      </div>
                      {o.label}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
          <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'space-between' }}>
            <button className="btn" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}>← Back</button>
            {step < 3
              ? <button className="btn btn-primary" onClick={() => setStep(step + 1)}>Continue →</button>
              : <button className="btn btn-primary" onClick={() => onSubmit(identity, vitals, symptoms, preview)}>Add to queue</button>
            }
          </div>
        </div>

        {/* Live recommendation preview */}
        <div>
          <div style={{ background: 'var(--bg-elev)', border: '1px solid var(--border)', borderRadius: 8, padding: 16, position: 'sticky', top: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div className="rec-brand">Live AI Recommendation</div>
              {preview.calculating && <span className="spinner" />}
            </div>
            {preview.esi ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div className={`rec-esi-large ${window.esiColor(preview.esi)}`}>{preview.esi}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{window.esiLabel(preview.esi)}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>Provisional score</div>
                  </div>
                </div>
                <div className="rec-confidence-row" style={{ background: 'var(--bg-sunken)', marginBottom: 10 }}>
                  <div className="rec-conf-num" style={{ fontSize: 16 }}>{preview.confidence}%</div>
                  <div style={{ flex: 1 }}>
                    <div className="rec-conf-bar-wrap">
                      <div className={`rec-conf-bar ${preview.confidence >= 80 ? '' : preview.confidence >= 65 ? 'med' : 'low'}`} style={{ width: `${preview.confidence}%` }} />
                    </div>
                  </div>
                </div>
                {preview.escalated && (
                  <div className="rec-escalation-badge" style={{ marginBottom: 10 }}>
                    <Icon name="alert" size={12} /> Escalated for safety
                  </div>
                )}
                <div style={{ fontSize: 12, color: 'var(--ink-2)', marginBottom: 10, padding: 10, background: 'var(--info-bg)', borderRadius: 5, borderLeft: '3px solid var(--info)' }}>
                  {preview.summary}
                </div>
                {preview.needs.length > 0 && (
                  <div className="rec-uncertainty" style={{ fontSize: 11 }}>
                    <strong>To raise confidence: </strong>{preview.needs.join(', ')}
                  </div>
                )}
              </>
            ) : (
              <div style={{ fontSize: 12, color: 'var(--ink-4)', textAlign: 'center', padding: 40 }}>
                Fill in fields to see a live AI recommendation.
                <br/><br/>
                <em>The AI updates as you type — showing you what it "sees" and how confident it is.</em>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ Simple live-recommendation engine ============
function computeRecommendation(identity, vitals, symptoms) {
  const age = parseInt(identity.age);
  if (!age || !symptoms.chief) return { esi: null, calculating: false, needs: [] };

  const hr = parseFloat(vitals.hr);
  const spo2 = parseFloat(vitals.spo2);
  const temp = parseFloat(vitals.temp);
  const sbp = parseFloat(vitals.sbp);
  const pain = parseFloat(vitals.pain);

  let esi = 3;
  let confidence = 70;
  const factors = [];
  const needs = [];
  let escalated = false;
  let summary = 'Provisional assessment based on current inputs.';

  // Critical red-flag observations
  const critical_obs = ['ams', 'stridor', 'cyanosis'];
  if (symptoms.observations.some(o => critical_obs.includes(o))) {
    esi = 1;
    factors.push('Critical airway/mental status finding');
    confidence = 92;
    summary = 'Critical finding detected — immediate resuscitation bay.';
  }
  // Chest pain in adults
  else if (symptoms.selected.includes('Chest pain') && age >= 30) {
    esi = 2;
    factors.push('Chest pain in adult');
    confidence = 82;
    summary = 'Chest pain workup — ECG within 10 min per protocol.';
    if (symptoms.observations.includes('diaphoresis')) { confidence += 6; factors.push('Diaphoresis observed'); }
  }
  else if (symptoms.selected.includes('Shortness of breath')) {
    esi = spo2 && spo2 < 92 ? 1 : spo2 && spo2 < 95 ? 2 : 3;
    factors.push('Shortness of breath');
    confidence = 80;
    summary = 'Respiratory presentation. Priority by SpO₂ and work of breathing.';
  }
  else if (symptoms.selected.includes('Bleeding') || symptoms.selected.includes('Trauma/injury')) {
    esi = 3;
    factors.push('Trauma/bleeding');
    confidence = 75;
    summary = 'Injury workup — assess for concealed severity.';
  }
  else if (symptoms.selected.includes('Fever')) {
    esi = age <= 5 ? 2 : age >= 65 ? 2 : 4;
    factors.push('Fever presentation');
    confidence = 75;
    summary = age <= 5 || age >= 65 ? 'Fever in age-vulnerable group — escalated for sepsis screening.' : 'Fever — standard evaluation.';
  }
  else if (symptoms.selected.includes('Abdominal pain')) {
    esi = 3;
    factors.push('Abdominal pain');
    confidence = 72;
    summary = 'Abdominal workup — many possible etiologies.';
  }
  else if (symptoms.selected.length > 0) {
    esi = 4;
    confidence = 80;
    summary = 'Non-critical presentation.';
  }

  // Age-vulnerable escalation
  if ((age <= 5 || age >= 75) && esi > 2 && (symptoms.selected.length > 0 || symptoms.observations.length > 0)) {
    esi = Math.max(2, esi - 1);
    escalated = true;
    factors.push(age <= 5 ? 'Pediatric age adjustment' : 'Geriatric age adjustment');
  }

  // Zero-history escalation
  if (identity.firstTime && esi > 3) {
    esi = 3;
    escalated = true;
    factors.push('Zero-history safety protocol');
    confidence = Math.max(50, confidence - 15);
  }

  // Under-reporter detection: high objective signs, low reported pain
  if (hr > 110 && pain !== '' && pain < 5 && sbp > 140) {
    esi = Math.max(1, esi - 1);
    escalated = true;
    factors.push('Objective vitals inconsistent with pain report');
    summary = 'Under-reporter pattern detected — objective signs escalated.';
  }

  // Missing data raises uncertainty
  if (!vitals.hr) { needs.push('heart rate'); confidence -= 5; }
  if (!vitals.sbp) { needs.push('blood pressure'); confidence -= 5; }
  if (!vitals.spo2) { needs.push('SpO₂'); confidence -= 4; }
  if (!vitals.temp) { needs.push('temperature'); confidence -= 3; }
  if (identity.firstTime) needs.push('history informant');

  // Confidence floor bias-to-escalate: below 60%, round ESI up
  if (confidence < 60 && esi > 2) {
    esi -= 1;
    escalated = true;
    factors.push('Low confidence → conservative escalation');
  }

  confidence = Math.max(45, Math.min(97, confidence));

  return { esi, confidence: Math.round(confidence), factors, escalated, summary, needs, calculating: false };
}

// ============ CHARGE NURSE VIEW ============
const ChargeView = ({ patients, surgeMode }) => {
  const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  patients.forEach(p => { dist[p.esiAI] = (dist[p.esiAI] || 0) + 1; });
  const total = patients.length;
  const critical = dist[1] + dist[2];
  const deteriorating = patients.filter(p => p.deteriorating).length;
  const avgWait = Math.round(patients.reduce((s, p) => s + window.getWaitMinutes(p), 0) / (patients.length || 1));
  const noHistory = patients.filter(p => !p.hasHistory).length;

  const esiRows = [
    { level: 1, color: 'var(--esi-1)', name: 'Immediate' },
    { level: 2, color: 'var(--esi-2)', name: 'Emergent' },
    { level: 3, color: 'var(--esi-3)', name: 'Urgent' },
    { level: 4, color: 'var(--esi-4)', name: 'Less urgent' },
    { level: 5, color: 'var(--esi-5)', name: 'Non-urgent' }
  ];

  const maxCount = Math.max(...Object.values(dist), 1);

  return (
    <div>
      <div className="charge-grid">
        <div className="stat-card">
          <div className="stat-label">Waiting</div>
          <div className="stat-value">{total}</div>
          <div className="stat-sub">{surgeMode ? '↑ surge active' : `avg ${avgWait}m wait`}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">ESI 1–2 in queue</div>
          <div className={`stat-value ${critical > 3 ? 'critical' : 'warn'}`}>{critical}</div>
          <div className="stat-sub">{critical > 3 ? 'above threshold' : 'within capacity'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Deteriorating</div>
          <div className={`stat-value ${deteriorating > 0 ? 'critical' : 'ok'}`}>{deteriorating}</div>
          <div className="stat-sub">auto re-triaged</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Zero-history</div>
          <div className="stat-value">{noHistory}</div>
          <div className="stat-sub">{Math.round(noHistory / total * 100)}% of queue</div>
        </div>
      </div>

      <div className="esi-distribution">
        <div className="dist-title">Queue distribution by ESI level</div>
        {esiRows.map(row => (
          <div key={row.level} className="dist-row">
            <div className="dist-label">
              <div className="dist-swatch" style={{ background: row.color }} />
              ESI-{row.level} · {row.name}
            </div>
            <div className="dist-bar-wrap">
              <div className="dist-bar" style={{ width: `${(dist[row.level] / maxCount) * 100}%`, background: row.color }} />
            </div>
            <div className="dist-count">{dist[row.level]}</div>
          </div>
        ))}
      </div>

      <div className="section-header">
        <div className="section-title">Staffing & capacity — Ward 3 East</div>
      </div>
      <div className="charge-grid">
        <div className="stat-card">
          <div className="stat-label">Beds available</div>
          <div className="stat-value warn">3 / 24</div>
          <div className="stat-sub">21 occupied</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Nurses on shift</div>
          <div className="stat-value">8</div>
          <div className="stat-sub">1:3 ratio</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">MDs on shift</div>
          <div className="stat-value">3</div>
          <div className="stat-sub">1 attending, 2 residents</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Boarding admissions</div>
          <div className="stat-value warn">6</div>
          <div className="stat-sub">avg boarding 4.2h</div>
        </div>
      </div>

      {surgeMode && (
        <div className="surge-banner" style={{ marginTop: 16 }}>
          <Icon name="alert" size={16} />
          <div>
            <strong>Surge protocol active — </strong>
            <span className="surge-detail">3× normal volume. AI auto-scoring all incoming; MD review triggered for every ESI-3 and above. Fast-track lane opened for ESI-4/5. Reverse-triage sweep started on inpatient units.</span>
          </div>
        </div>
      )}

      <div className="section-header" style={{ marginTop: 24 }}>
        <div className="section-title">System integration status</div>
      </div>
      <div style={{ background: 'var(--bg-elev)', border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 12 }}>
          {[
            ['Epic EHR', 'Connected · syncing every 30s'],
            ['Vital signs monitor (Philips)', 'Connected · realtime stream'],
            ['Bed management (Teletracking)', 'Connected · 21/24 occupied'],
            ['Staff roster (Symplr)', 'Connected · 8 RN, 3 MD on shift'],
            ['Lab / imaging (Epic Beaker)', 'Connected'],
            ['HIPAA audit log', 'Active · WORM storage, 7-year retention']
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ok)' }}></span>
              <span style={{ color: 'var(--ink-2)', fontWeight: 500 }}>{k}</span>
              <span style={{ color: 'var(--ink-4)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============ AUDIT VIEW ============
const AuditView = ({ auditLog }) => {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, padding: '12px 16px', background: 'var(--bg-elev)', border: '1px solid var(--border)', borderRadius: 8 }}>
        <Icon name="shield" size={16} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink)' }}>HIPAA-compliant audit trail</div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>
            Every AI recommendation, clinician override, and PHI access is logged with timestamp and clinician ID. WORM (write-once-read-many) storage · 7-year retention · encrypted at rest and in transit.
          </div>
        </div>
        <button className="btn">Export CSV</button>
      </div>

      <div className="audit-table">
        <div className="audit-row header">
          <div>Time</div>
          <div>Event</div>
          <div>Detail</div>
          <div>Patient</div>
          <div>Clinician</div>
        </div>
        {auditLog.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--ink-4)' }}>
            No audit events yet. Interact with the queue to see events populate.
          </div>
        )}
        {auditLog.map((a, i) => (
          <div key={i} className="audit-row">
            <div className="audit-time">{a.timeStr}</div>
            <div>
              <span className={`audit-type ${a.type}`}>{a.type}</span>
            </div>
            <div className="audit-detail">{a.title}: {a.detail}</div>
            <div className="audit-patient">{a.patientName}</div>
            <div className="audit-clinician">{a.clinician}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

Object.assign(window, { IntakeView, ChargeView, AuditView, computeRecommendation });
