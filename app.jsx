// PatientTriage.ai — Main app
const { useState: useS, useEffect: useE, useMemo: useM, useRef: useR } = React;

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function nowStr() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const CLINICIAN = 'RN-M.Alvarez';

function App() {
  const [view, setView] = useS(() => localStorage.getItem('ptai_view') || 'queue');
  const [surge, setSurge] = useS(() => localStorage.getItem('ptai_surge') === '1');
  const [selectedId, setSelectedId] = useS(null);
  const [filter, setFilter] = useS('all');
  const [overrides, setOverrides] = useS({});
  const [auditLog, setAuditLog] = useS([]);
  const [now, setNow] = useS(Date.now());
  const [surgePatients, setSurgePatients] = useS([]);

  useE(() => { localStorage.setItem('ptai_view', view); }, [view]);
  useE(() => { localStorage.setItem('ptai_surge', surge ? '1' : '0'); }, [surge]);

  // Ticking clock (for wait times)
  useE(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  // Seed initial audit log with the deteriorating case + a few AI events
  useE(() => {
    const initial = [];
    const deteriorating = window.PATIENTS.find(p => p.deteriorating);
    if (deteriorating) {
      initial.push({
        timeStr: '−42m',
        type: 'intake',
        eventClass: 'info',
        title: 'Patient checked in',
        detail: `${deteriorating.name} — chief complaint: ${deteriorating.chief}`,
        patientId: deteriorating.id,
        patientName: deteriorating.name,
        clinician: 'RN-J.Park'
      });
      initial.push({
        timeStr: '−42m',
        type: 'recommendation',
        eventClass: 'info',
        title: 'AI initial recommendation',
        detail: `ESI-${deteriorating.esiAIInitial} (${window.esiLabel(deteriorating.esiAIInitial)}) · confidence 88%`,
        patientId: deteriorating.id,
        patientName: deteriorating.name,
        clinician: 'PatientTriage.ai'
      });
      initial.push({
        timeStr: '−4m',
        type: 'deterioration',
        eventClass: 'critical',
        title: 'Deterioration detected',
        detail: `Re-check vitals: HR 74→88, new vomiting reported, "worst headache of life" descriptor used`,
        patientId: deteriorating.id,
        patientName: deteriorating.name,
        clinician: 'PatientTriage.ai'
      });
      initial.push({
        timeStr: '−4m',
        type: 'recommendation',
        eventClass: 'critical',
        title: 'AI re-triage',
        detail: `Escalated ESI-${deteriorating.esiAIInitial} → ESI-${deteriorating.esiAI}. Reason: SAH-pattern risk (thunderclap + vomiting + OCP + trending HR)`,
        patientId: deteriorating.id,
        patientName: deteriorating.name,
        clinician: 'PatientTriage.ai'
      });
    }
    setAuditLog(initial);
  }, []);

  // Surge: generate synthetic extra patients
  useE(() => {
    if (surge && surgePatients.length === 0) {
      const templates = window.PATIENTS.slice(4, 14);
      const extras = templates.map((t, i) => ({
        ...t,
        id: 'SURGE-' + (100 + i),
        name: `Surge patient ${i + 1}`,
        displayName: `Surge patient ${i + 1}`,
        mrn: null,
        arrivedAt: Date.now() - Math.floor(Math.random() * 8) * 60 * 1000,
        confidence: Math.max(55, t.confidence - 15),
        tags: [...(t.tags || []), 'nohistory'],
        hasHistory: false
      }));
      setSurgePatients(extras);
    }
    if (!surge) setSurgePatients([]);
  }, [surge]);

  const allPatients = useM(() => {
    return [...window.PATIENTS, ...surgePatients];
  }, [surgePatients]);

  const filteredPatients = useM(() => {
    let list = [...allPatients];
    if (filter === 'critical') list = list.filter(p => (overrides[p.id]?.newEsi || p.esiAI) <= 2);
    else if (filter === 'pedi') list = list.filter(p => p.age <= 12);
    else if (filter === 'geri') list = list.filter(p => p.age >= 65);
    else if (filter === 'deteriorating') list = list.filter(p => p.deteriorating);
    else if (filter === 'nohistory') list = list.filter(p => !p.hasHistory);
    // Sort: ESI ascending, then wait desc, then deteriorating first
    list.sort((a, b) => {
      if (a.deteriorating && !b.deteriorating) return -1;
      if (!a.deteriorating && b.deteriorating) return 1;
      const aEsi = overrides[a.id]?.newEsi || a.esiAI;
      const bEsi = overrides[b.id]?.newEsi || b.esiAI;
      if (aEsi !== bEsi) return aEsi - bEsi;
      return a.arrivedAt - b.arrivedAt;
    });
    return list;
  }, [allPatients, filter, overrides]);

  const selectedPatient = useM(
    () => allPatients.find(p => p.id === selectedId),
    [allPatients, selectedId]
  );

  const stats = useM(() => {
    const critical = allPatients.filter(p => (overrides[p.id]?.newEsi || p.esiAI) <= 2).length;
    const deteriorating = allPatients.filter(p => p.deteriorating).length;
    const overThreshold = allPatients.filter(p => {
      const esi = overrides[p.id]?.newEsi || p.esiAI;
      return window.getWaitMinutes(p, now) > window.ESI_MAX_WAIT[esi];
    }).length;
    return { total: allPatients.length, critical, deteriorating, overThreshold };
  }, [allPatients, overrides, now]);

  function handleOverride(patientId, data) {
    setOverrides(prev => ({ ...prev, [patientId]: data }));
    const p = allPatients.find(x => x.id === patientId);
    setAuditLog(prev => [{
      timeStr: nowStr(),
      type: 'override',
      eventClass: 'warn',
      title: 'Clinician override',
      detail: `AI recommended ESI-${p.esiAI} (${p.confidence}%). Overridden to ESI-${data.newEsi}. Reason: ${data.reason.replace(/_/g, ' ')}${data.note ? ` — "${data.note}"` : ''}`,
      patientId,
      patientName: p.displayName || p.name,
      clinician: CLINICIAN
    }, ...prev]);
  }

  function handleIntake(identity, vitals, symptoms, preview) {
    // Just log it and go back to queue
    setAuditLog(prev => [{
      timeStr: nowStr(),
      type: 'intake',
      eventClass: 'info',
      title: 'New patient intake',
      detail: `${identity.name || 'Unnamed'} · age ${identity.age} · Chief: ${symptoms.chief}. AI: ESI-${preview.esi} (${preview.confidence}%)`,
      patientId: 'NEW-' + Date.now(),
      patientName: identity.name || 'New patient',
      clinician: CLINICIAN
    }, ...prev]);
    setView('queue');
  }

  const navCounts = {
    queue: filteredPatients.length,
    intake: null,
    charge: null,
    audit: auditLog.length
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">
            <div className="brand-mark">P+</div>
            <div>
              <div className="brand-name">PatientTriage.ai</div>
              <div className="brand-sub">v2.1 · ESI-calibrated</div>
            </div>
          </div>
        </div>
        <div className="sidebar-hospital">
          Signed in to
          <strong>Riverside Memorial · ED 3E</strong>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section-label">Triage</div>
          <button className={`nav-item ${view === 'queue' ? 'active' : ''}`} onClick={() => setView('queue')}>
            <Icon name="queue" size={16} />
            Live queue
            <span className="nav-count">{navCounts.queue}</span>
          </button>
          <button className={`nav-item ${view === 'intake' ? 'active' : ''}`} onClick={() => setView('intake')}>
            <Icon name="intake" size={16} />
            New intake
          </button>
          <div className="nav-section-label" style={{ marginTop: 8 }}>Oversight</div>
          <button className={`nav-item ${view === 'charge' ? 'active' : ''}`} onClick={() => setView('charge')}>
            <Icon name="charge" size={16} />
            Charge dashboard
            {stats.overThreshold > 0 && <span className="nav-badge">{stats.overThreshold}</span>}
          </button>
          <button className={`nav-item ${view === 'audit' ? 'active' : ''}`} onClick={() => setView('audit')}>
            <Icon name="audit" size={16} />
            Audit log
            <span className="nav-count">{navCounts.audit}</span>
          </button>
        </nav>
        <div className="sidebar-user">
          <div className="user-avatar">MA</div>
          <div className="user-info">
            <strong>Maria Alvarez, RN</strong>
            <span>Triage · Shift 07:00–19:00</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        <header className="topbar">
          <div className="topbar-title">
            {view === 'queue' && <>Live triage queue<span className="topbar-sub">Sorted by acuity · re-triaged every 30s</span></>}
            {view === 'intake' && <>New patient intake<span className="topbar-sub">Live AI recommendation updates as you type</span></>}
            {view === 'charge' && <>Charge nurse floor overview<span className="topbar-sub">Riverside Memorial · ED 3 East</span></>}
            {view === 'audit' && <>Audit log<span className="topbar-sub">HIPAA-compliant · WORM storage</span></>}
          </div>
          <div className="topbar-spacer" />
          <div className="topbar-stat">
            <span>ESI 1–2</span>
            <strong className={stats.critical > 3 ? '' : ''} style={{ color: stats.critical > 3 ? 'var(--esi-1)' : 'var(--ink)' }}>{stats.critical}</strong>
          </div>
          <div className="topbar-stat">
            <span>Deteriorating</span>
            <strong style={{ color: stats.deteriorating > 0 ? 'var(--esi-1)' : 'var(--ink)' }}>{stats.deteriorating}</strong>
          </div>
          <div className="topbar-stat">
            <span>Over wait threshold</span>
            <strong style={{ color: stats.overThreshold > 0 ? 'var(--esi-2)' : 'var(--ink)' }}>{stats.overThreshold}</strong>
          </div>
          <button className={`surge-toggle ${surge ? 'active' : ''}`} onClick={() => setSurge(!surge)}>
            <span className="dot" />
            {surge ? 'Surge mode ON' : 'Surge mode'}
          </button>
        </header>

        <div className="content">
          {view === 'queue' && (
            <>
              {surge && (
                <div className="surge-banner">
                  <Icon name="alert" size={16} />
                  <div>
                    <strong>Surge protocol active. </strong>
                    <span className="surge-detail">Simulating 3× arrivals ({surgePatients.length} additional patients). Confidence scores lowered for surge-intake patients (limited data). AI has flagged all ESI-3+ for MD sign-off. Fast-track lane open for ESI-4/5.</span>
                  </div>
                </div>
              )}

              <div className="filter-row">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'critical', label: 'ESI 1–2', count: stats.critical },
                  { id: 'deteriorating', label: 'Deteriorating', count: stats.deteriorating },
                  { id: 'pedi', label: 'Pediatric', count: allPatients.filter(p => p.age <= 12).length },
                  { id: 'geri', label: 'Geriatric', count: allPatients.filter(p => p.age >= 65).length },
                  { id: 'nohistory', label: 'Zero-history', count: allPatients.filter(p => !p.hasHistory).length }
                ].map(f => (
                  <div key={f.id} className={`chip ${filter === f.id ? 'active' : ''}`} onClick={() => setFilter(f.id)}>
                    {f.label}
                    {f.count != null && <span className="chip-count">{f.count}</span>}
                  </div>
                ))}
                <div style={{ flex: 1 }} />
                <div style={{ fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)' }}>
                  Auto-refresh · Last check: {new Date(now).toLocaleTimeString()}
                </div>
              </div>

              {filteredPatients.filter(p => p.deteriorating).length > 0 && (
                <>
                  <div className="section-header">
                    <div className="section-title" style={{ color: 'var(--esi-1)' }}>⚡ Deteriorating in waiting room</div>
                    <div className="section-count">{filteredPatients.filter(p => p.deteriorating).length} patient(s)</div>
                  </div>
                  <div className="queue-list" style={{ marginBottom: 16 }}>
                    {filteredPatients.filter(p => p.deteriorating).map(p => (
                      <PatientCard key={p.id} patient={{ ...p, esiAI: overrides[p.id]?.newEsi || p.esiAI }} onClick={() => setSelectedId(p.id)} now={now} />
                    ))}
                  </div>
                </>
              )}

              <div className="section-header">
                <div className="section-title">Waiting queue</div>
                <div className="section-count">{filteredPatients.filter(p => !p.deteriorating).length} patient(s)</div>
              </div>
              <div className="queue-list">
                {filteredPatients.filter(p => !p.deteriorating).map(p => (
                  <PatientCard key={p.id} patient={{ ...p, esiAI: overrides[p.id]?.newEsi || p.esiAI }} onClick={() => setSelectedId(p.id)} now={now} />
                ))}
              </div>
            </>
          )}

          {view === 'intake' && <IntakeView onSubmit={handleIntake} />}
          {view === 'charge' && <ChargeView patients={allPatients} surgeMode={surge} />}
          {view === 'audit' && <AuditView auditLog={auditLog} />}
        </div>
      </main>

      {selectedPatient && (
        <PatientDrawer
          patient={selectedPatient}
          onClose={() => setSelectedId(null)}
          overrides={overrides}
          onOverride={handleOverride}
          auditLog={auditLog}
        />
      )}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
