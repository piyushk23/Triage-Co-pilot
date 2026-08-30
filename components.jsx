// PatientTriage.ai — Components
const { useState, useEffect, useMemo, useRef } = React;

// ============ Icons (inline SVG, minimal set) ============
const Icon = ({ name, size = 16 }) => {
  const paths = {
    queue: <><rect x="3" y="4" width="18" height="3" rx="1"/><rect x="3" y="10.5" width="18" height="3" rx="1"/><rect x="3" y="17" width="18" height="3" rx="1"/></>,
    intake: <><path d="M12 5v14M5 12h14"/></>,
    charge: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    audit: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></>,
    close: <><path d="M18 6L6 18M6 6l18 18"/></>,
    alert: <><path d="M12 9v4M12 17h.01"/><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></>,
    check: <path d="M20 6L9 17l-5-5"/>,
    heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>,
    trending: <><path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
    clock: <><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></>,
    trendup: <><path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/></>,
    chevron: <path d="M9 18l6-6-6-6"/>
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
};

// ============ ESI Badge ============
const EsiBadge = ({ level, size = 'md' }) => {
  const cls = window.esiColor(level);
  const label = window.esiLabel(level);
  return (
    <div className="esi-badge-col">
      <div className={`esi-badge ${cls}`} style={size === 'lg' ? { width: 44, height: 44, fontSize: 20 } : {}}>{level}</div>
      <div className="esi-label">{label}</div>
    </div>
  );
};

// ============ Confidence Bar ============
const ConfidenceBar = ({ value, showLabel = true }) => {
  const cls = value >= 80 ? '' : value >= 65 ? 'med' : 'low';
  return (
    <div className="confidence">
      {showLabel && <div className="confidence-label">AI Confidence</div>}
      <div className="confidence-bar">
        <div className={`confidence-fill ${cls}`} style={{ width: `${value}%` }} />
      </div>
      <div className="confidence-value">{value}%</div>
    </div>
  );
};

// ============ Patient Card (queue row) ============
const PatientCard = ({ patient, onClick, now }) => {
  const wait = window.getWaitMinutes(patient, now);
  const maxWait = window.ESI_MAX_WAIT[patient.esiAI];
  const waitStatus = wait > maxWait ? 'wait-danger' : wait > maxWait * 0.75 ? 'wait-warn' : '';

  const v = patient.vitals;
  const age = patient.age;
  const hrStatus = window.vitalStatus('hr', v.hr, age);
  const bpStatus = window.vitalStatus('sbp', v.sbp, age);
  const spo2Status = window.vitalStatus('spo2', v.spo2, age);
  const tempStatus = window.vitalStatus('temp', v.temp, age);

  const displayName = patient.displayName || patient.name;
  const isPedi = age <= 12;
  const isGeri = age >= 65;

  return (
    <div className={`patient-card ${patient.deteriorating ? 'deteriorating' : ''}`} onClick={onClick}>
      <EsiBadge level={patient.esiAI} />
      <div className="patient-main">
        <div className="patient-header">
          <div className="patient-name">{displayName}</div>
          <div className="patient-meta">
            {age}y<span className="sep">·</span>{patient.sex}
            {patient.mrn && <><span className="sep">·</span>{patient.mrn}</>}
            {!patient.hasHistory && <><span className="sep">·</span><span style={{ color: 'var(--warn)' }}>no history</span></>}
          </div>
        </div>
        <div className="patient-complaint">{patient.chief}</div>
        <div className="vitals-strip">
          <span className={`vital-mini ${hrStatus}`}><span className="vital-mini-label">HR</span><strong>{v.hr}</strong></span>
          <span className={`vital-mini ${bpStatus}`}><span className="vital-mini-label">BP</span><strong>{v.sbp}</strong></span>
          <span className={`vital-mini ${spo2Status}`}><span className="vital-mini-label">SpO₂</span><strong>{v.spo2}%</strong></span>
          <span className={`vital-mini ${tempStatus}`}><span className="vital-mini-label">T</span><strong>{v.temp}°</strong></span>
          {v.pain != null && <span className="vital-mini"><span className="vital-mini-label">Pain</span><strong>{v.pain}/10</strong></span>}
        </div>
        <div className="patient-tags" style={{ marginTop: 6 }}>
          {isPedi && <span className="tag tag-pedi">Pediatric</span>}
          {isGeri && <span className="tag tag-geri">Geriatric</span>}
          {patient.tags.includes('esc') && <span className="tag tag-esc">↑ Escalated</span>}
          {patient.tags.includes('alert') && <span className="tag tag-alert">Watch</span>}
          {patient.tags.includes('nohistory') && <span className="tag tag-nohistory">Zero-history</span>}
          {patient.deteriorating && <span className="tag tag-alert">⚡ Deteriorating</span>}
        </div>
      </div>
      <div className="patient-right">
        <div style={{ textAlign: 'right' }}>
          <div className={`wait-time ${waitStatus}`}>{wait}m</div>
          <div className="wait-label">waited</div>
        </div>
        <ConfidenceBar value={patient.confidence} />
      </div>
    </div>
  );
};

// ============ AI Recommendation Card (inside drawer) ============
const RecommendationCard = ({ patient, onOverride, override }) => {
  const r = patient.reasoning;
  const effectiveEsi = override ? override.newEsi : patient.esiAI;
  const cls = window.esiColor(effectiveEsi);
  const confCls = patient.confidence >= 80 ? '' : patient.confidence >= 65 ? 'med' : 'low';

  return (
    <div className="rec-card">
      <div className="rec-header">
        <div className={`rec-esi-large ${cls}`}>{effectiveEsi}</div>
        <div className="rec-title">
          <h3>{window.esiLabel(effectiveEsi)}{override && <span style={{ fontSize: 11, color: 'var(--warn)', marginLeft: 8, fontWeight: 500 }}>· Clinician override</span>}</h3>
          <div className="rec-title-sub">
            {override ? `Originally recommended ESI-${patient.esiAI}` : (
              r.escalated
                ? `Escalated from rule-based ESI-${patient.esiRule || '?'}`
                : `Consistent with rule-based ESI-${patient.esiRule}`
            )}
          </div>
        </div>
        <div className="rec-brand">PatientTriage.ai</div>
      </div>

      <div className="rec-confidence-row">
        <div className="rec-conf-num">{patient.confidence}%</div>
        <div style={{ flex: 1 }}>
          <div className="rec-conf-label" style={{ marginBottom: 4 }}>AI Confidence</div>
          <div className="rec-conf-bar-wrap">
            <div className={`rec-conf-bar ${confCls}`} style={{ width: `${patient.confidence}%` }} />
          </div>
        </div>
      </div>

      {r.escalated && !override && (
        <div className="rec-escalation-badge">
          <Icon name="alert" size={12} />
          Escalated under uncertainty (safety-first bias)
        </div>
      )}

      <div className="rec-summary">{r.summary}</div>

      <div className="rec-reasoning">
        <div className="rec-section-label">Contributing Factors</div>
        <div className="factor-list">
          {r.factors.map((f, i) => (
            <div key={i} className="factor-row">
              <div className="factor-name">{f.name}</div>
              <div className="factor-bar-wrap">
                <div className={`factor-bar ${f.direction}`} style={{ width: `${f.weight * 100}%` }} />
              </div>
              <div className="factor-weight">{f.direction === 'up' ? '↑' : '↓'} {(f.weight * 100).toFixed(0)}%</div>
            </div>
          ))}
        </div>
      </div>

      {r.escalationReason && (
        <div className="rec-uncertainty" style={{ background: '#f5eef8', borderColor: '#e0cfe9', color: '#4a2a5e' }}>
          <strong>Why escalated: </strong>{r.escalationReason}
        </div>
      )}

      <div className="rec-uncertainty">
        <strong>Uncertainty: </strong>{r.uncertainty}
      </div>

      <div className="rec-actions">
        <button className="btn btn-primary">Accept recommendation</button>
        <button className="btn" onClick={onOverride}>Override</button>
      </div>
    </div>
  );
};

// ============ Vitals grid ============
const VitalsGrid = ({ patient }) => {
  const v = patient.vitals;
  const age = patient.age;
  const cells = [
    { label: 'Heart rate', value: v.hr, unit: 'bpm', key: 'hr', range: window.VITAL_RANGES[window.ageGroup(age)].hr },
    { label: 'Blood pressure', value: `${v.sbp}${v.sbpDiff ? ` (Δ${v.sbpDiff})` : ''}`, unit: 'mmHg', key: 'sbp', rawValue: v.sbp, range: window.VITAL_RANGES[window.ageGroup(age)].sbp },
    { label: 'Resp rate', value: v.rr, unit: '/min', key: 'rr', range: window.VITAL_RANGES[window.ageGroup(age)].rr },
    { label: 'SpO₂', value: v.spo2, unit: '%', key: 'spo2', range: window.VITAL_RANGES[window.ageGroup(age)].spo2 },
    { label: 'Temperature', value: v.temp, unit: '°C', key: 'temp', range: window.VITAL_RANGES[window.ageGroup(age)].temp },
    { label: 'Pain', value: v.pain != null ? v.pain : '—', unit: v.pain != null ? '/10' : '', key: 'pain', range: [0, 10] }
  ];
  return (
    <div className="vitals-grid">
      {cells.map(c => {
        const raw = c.rawValue != null ? c.rawValue : (typeof c.value === 'number' ? c.value : null);
        const status = raw != null ? window.vitalStatus(c.key, raw, age) : 'normal';
        return (
          <div key={c.key} className={`vital-cell ${status}`}>
            <div className="vital-cell-label">{c.label}</div>
            <div className="vital-cell-value">
              {c.value}<span className="vital-cell-unit"> {c.unit}</span>
            </div>
            <div className="vital-cell-range">
              age-adj {c.range[0]}–{c.range[1]}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============ Patient Drawer ============
const PatientDrawer = ({ patient, onClose, overrides, onOverride, auditLog }) => {
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const override = overrides[patient.id];

  const patientAudit = auditLog.filter(a => a.patientId === patient.id);
  const displayName = patient.displayName || patient.name;

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <EsiBadge level={override ? override.newEsi : patient.esiAI} size="lg" />
          <div className="drawer-title">
            <h2>{displayName}</h2>
            <div className="drawer-title-sub">
              {patient.age}y · {patient.sex} · {patient.mrn || 'No MRN — unidentified'}
              {' · '}Arrived {window.getWaitMinutes(patient)}m ago
            </div>
          </div>
          <span className="hipaa-badge"><span className="dot" />PHI · HIPAA logged</span>
          <button className="drawer-close" onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="drawer-body">
          <RecommendationCard
            patient={patient}
            override={override}
            onOverride={() => setShowOverrideModal(true)}
          />

          <div className="rec-section-label">Vitals</div>
          <VitalsGrid patient={patient} />

          <div className="rec-section-label">Nurse observations</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
            {patient.observations.map((o, i) => (
              <div key={i} style={{ fontSize: 13, color: 'var(--ink-2)', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>· {o}</div>
            ))}
          </div>

          <div className="rec-section-label">Medical history</div>
          <div style={{ padding: '10px 12px', background: 'var(--bg-sunken)', borderRadius: 5, fontSize: 12, color: 'var(--ink-2)', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
            {patient.history.length > 0 ? patient.history.join(' · ') : <em style={{ color: 'var(--warn)' }}>No prior records — first-time patient</em>}
          </div>

          <div className="rec-section-label">Medications</div>
          <div style={{ padding: '10px 12px', background: 'var(--bg-sunken)', borderRadius: 5, fontSize: 12, color: 'var(--ink-2)', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
            {patient.medications.length > 0 ? patient.medications.join(' · ') : <em>None on file</em>}
          </div>

          <div className="rec-section-label">Allergies</div>
          <div style={{ padding: '10px 12px', background: 'var(--danger-bg)', borderRadius: 5, fontSize: 12, color: 'var(--danger)', marginBottom: 20, fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
            {patient.allergies.join(' · ')}
          </div>

          <div className="rec-section-label" style={{ marginBottom: 8 }}>Audit trail (this patient)</div>
          <div className="timeline">
            {patientAudit.length === 0 && <div style={{ fontSize: 12, color: 'var(--ink-4)', fontStyle: 'italic' }}>No audit events yet for this patient.</div>}
            {patientAudit.map((a, i) => (
              <div key={i} className={`timeline-item event-${a.eventClass || 'info'}`}>
                <div className="timeline-time">{a.timeStr}</div>
                <div className="timeline-title">{a.title}</div>
                <div className="timeline-body">{a.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {showOverrideModal && (
        <OverrideModal
          patient={patient}
          onCancel={() => setShowOverrideModal(false)}
          onSubmit={(data) => {
            onOverride(patient.id, data);
            setShowOverrideModal(false);
          }}
        />
      )}
    </>
  );
};

// ============ Override Modal ============
const OVERRIDE_REASONS = [
  { id: 'clinical_judgment', title: 'Clinical judgment / gestalt', desc: 'My assessment differs based on experience or unquantified cues.' },
  { id: 'additional_info', title: 'Additional information not captured', desc: 'Info from patient, family, or exam that AI didn\'t see.' },
  { id: 'known_baseline', title: 'Known patient baseline', desc: 'This vital/finding is normal for this specific patient.' },
  { id: 'workflow_constraint', title: 'Workflow / capacity constraint', desc: 'Resource-based routing decision, not acuity-based.' },
  { id: 'other', title: 'Other', desc: 'Please describe in the notes field.' }
];

const OverrideModal = ({ patient, onCancel, onSubmit }) => {
  const [newEsi, setNewEsi] = useState(patient.esiAI);
  const [reason, setReason] = useState('clinical_judgment');
  const [note, setNote] = useState('');

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Override AI recommendation</h3>
          <p>Current recommendation: ESI-{patient.esiAI} ({window.esiLabel(patient.esiAI)}) · Confidence {patient.confidence}%. Your override will be logged with your clinician ID and reason.</p>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">New severity level</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  onClick={() => setNewEsi(n)}
                  style={{
                    flex: 1,
                    padding: '10px 0',
                    borderRadius: 6,
                    border: '1px solid ' + (newEsi === n ? 'var(--ink)' : 'var(--border-strong)'),
                    background: newEsi === n ? `var(--esi-${n})` : 'var(--bg-elev)',
                    color: newEsi === n ? 'white' : 'var(--ink-2)',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    fontSize: 15,
                    cursor: 'pointer'
                  }}
                >
                  ESI-{n}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Reason (required)</label>
            <div className="form-radio-list">
              {OVERRIDE_REASONS.map(r => (
                <label key={r.id} className={`form-radio ${reason === r.id ? 'selected' : ''}`}>
                  <input type="radio" name="reason" checked={reason === r.id} onChange={() => setReason(r.id)} />
                  <div className="form-radio-body">
                    <div className="form-radio-title">{r.title}</div>
                    <div className="form-radio-desc">{r.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Clinical note (optional)</label>
            <textarea
              className="form-textarea"
              placeholder="Free-text explanation for the record…"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSubmit({ newEsi, reason, note })}>
            Submit override
          </button>
        </div>
      </div>
    </div>
  );
};

// Expose
Object.assign(window, {
  Icon, EsiBadge, ConfidenceBar, PatientCard, RecommendationCard,
  VitalsGrid, PatientDrawer, OverrideModal, OVERRIDE_REASONS
});
