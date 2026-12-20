import {
  Check,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  FileText,
  Mail,
  MessageSquare,
  Printer,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { api } from '../api';
import {
  PRIORITIES,
  STATUS_META,
  WORK_MODES,
  companyGradient,
  companyInitials,
} from '../constants';
import { ScoreGauge } from './ScoreGauge';

export function ApplicationDrawer({
  application,
  initialTab = 'details',
  onClose,
  onUpdate,
  onDelete,
  onAnalyze,
  onGenerateOutreach,
  onGeneratePrep,
  onOpenResumePrint,
  onToast,
}) {
  const [tab, setTab] = useState(initialTab);
  const [draftOverrides, setDraftOverrides] = useState({});
  const [tone, setTone] = useState('professional');
  const [busyAction, setBusyAction] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [revealedTips, setRevealedTips] = useState({});
  const [practiceNotes, setPracticeNotes] = useState({});
  const [evaluations, setEvaluations] = useState({});
  const [evaluatingKey, setEvaluatingKey] = useState('');

  const draft = { ...application, ...draftOverrides };
  const updateDraftField = (field, value) =>
    setDraftOverrides((prev) => ({ ...prev, [field]: value }));

  async function handleCopy(key, value) {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    onToast('Copied to clipboard');
    setTimeout(() => setCopiedKey(''), 1800);
  }

  async function handleSaveDetails(e) {
    e.preventDefault();
    setBusyAction('save');
    try {
      await onUpdate(application.id, {
        company: draft.company,
        role: draft.role,
        status: draft.status,
        workMode: draft.workMode,
        priority: draft.priority,
        location: draft.location,
        salaryRange: draft.salaryRange,
        jobUrl: draft.jobUrl,
        appliedDate: draft.appliedDate,
        interviewDate: draft.interviewDate,
        interviewStage: draft.interviewStage,
        followUpDate: draft.followUpDate,
        contactName: draft.contactName,
        contactEmail: draft.contactEmail,
        jobDescription: draft.jobDescription,
        notes: draft.notes,
      });
      setDraftOverrides({});
    } finally {
      setBusyAction('');
    }
  }

  async function handleRunAiMatch() {
    setBusyAction('analyze');
    try {
      if (draft.jobDescription !== application.jobDescription) {
        await onUpdate(application.id, { jobDescription: draft.jobDescription });
        setDraftOverrides((prev) => {
          const next = { ...prev };
          delete next.jobDescription;
          return next;
        });
      }
      await onAnalyze(application.id, { jobDescription: draft.jobDescription });
    } finally {
      setBusyAction('');
    }
  }

  async function handleRunOutreach() {
    setBusyAction('outreach');
    try {
      await onGenerateOutreach(application.id, { tone });
    } finally {
      setBusyAction('');
    }
  }

  async function handleRunPrep() {
    setBusyAction('prep');
    try {
      await onGeneratePrep(application.id);
    } finally {
      setBusyAction('');
    }
  }

  async function handleEvaluateAnswer(key, q) {
    const userAnswer = practiceNotes[key] || '';
    if (!userAnswer.trim()) {
      onToast('Write your answer in the box before evaluating.', true);
      return;
    }
    setEvaluatingKey(key);
    try {
      const { evaluation } = await api.evaluateApplicationAnswer(application.id, {
        question: q.question,
        focusArea: q.focusArea,
        userAnswer,
      });
      setEvaluations((prev) => ({ ...prev, [key]: evaluation }));
      onToast(`Evaluated answer: ${evaluation.score}/10`);
    } catch (err) {
      onToast(err.message, true);
    } finally {
      setEvaluatingKey('');
    }
  }

  const ai = application.aiAnalysis;
  const prep = application.interviewPrep;

  function renderQuestionBlock(q, key, badgeColor) {
    const isShown = revealedTips[key] ?? true;
    const evaluation = evaluations[key];
    return (
      <div key={key} className="question-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, color: badgeColor }}>
            {q.focusArea || 'Interview Question'}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            style={{ padding: '3px 8px', fontSize: 11 }}
            onClick={() => setRevealedTips((prev) => ({ ...prev, [key]: !isShown }))}
          >
            {isShown ? <EyeOff size={12} /> : <Eye size={12} />}
            <span>{isShown ? 'Hide Tip' : 'Show Tip'}</span>
          </button>
        </div>
        <h4>{q.question}</h4>
        <textarea
          className="textarea"
          style={{ minHeight: 68, marginBottom: 8 }}
          placeholder="Type your practice answer here, then click Evaluate with AI..."
          value={practiceNotes[key] || ''}
          onChange={(e) => setPracticeNotes((prev) => ({ ...prev, [key]: e.target.value }))}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: isShown && q.tip ? 8 : 0 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={evaluatingKey === key}
            onClick={() => handleEvaluateAnswer(key, q)}
          >
            <Sparkles size={13} />
            <span>{evaluatingKey === key ? 'Scoring...' : 'Evaluate My Answer'}</span>
          </button>
          {evaluation && (
            <span
              className={`score-pill ${
                evaluation.score >= 8
                  ? 'score-high'
                  : evaluation.score >= 6
                    ? 'score-mid'
                    : 'score-low'
              }`}
            >
              {evaluation.score}/10 — {evaluation.verdict}
            </span>
          )}
        </div>

        {evaluation && (
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 12,
              marginTop: 8,
              marginBottom: isShown && q.tip ? 8 : 0,
              fontSize: 12.5,
            }}
          >
            {evaluation.strengths?.length > 0 && (
              <div style={{ marginBottom: 6 }}>
                <strong style={{ color: 'var(--success)' }}>Strengths: </strong>
                <span>{evaluation.strengths.join(' ')}</span>
              </div>
            )}
            {evaluation.improvements?.length > 0 && (
              <div style={{ marginBottom: 6 }}>
                <strong style={{ color: 'var(--warning)' }}>Next Polish: </strong>
                <span>{evaluation.improvements.join(' ')}</span>
              </div>
            )}
            {evaluation.sampleUpgrade && (
              <div style={{ color: 'var(--text-muted)' }}>
                <strong>Stronger Sample Framing: </strong>
                <span>{evaluation.sampleUpgrade}</span>
              </div>
            )}
          </div>
        )}

        {isShown && q.tip && <div className="question-tip">Tip: {q.tip}</div>}
      </div>
    );
  }

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div
              className="company-avatar"
              style={{
                width: 42,
                height: 42,
                fontSize: 15,
                background: companyGradient(application.company),
              }}
            >
              {companyInitials(application.company)}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>
                  {application.company}
                </span>
                <select
                  className="select"
                  style={{ width: 120, padding: '3px 8px', fontSize: 11.5, fontWeight: 700 }}
                  value={application.status}
                  onChange={(e) => onUpdate(application.id, { status: e.target.value })}
                  aria-label="Quick status change"
                >
                  {STATUS_META.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <span className={`pill pill-${application.priority}`}>{application.priority}</span>
              </div>
              <h2 style={{ margin: '4px 0 0', fontSize: 19 }}>{application.role}</h2>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {application.jobUrl && (
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm"
                title="Open job posting"
              >
                <ExternalLink size={14} />
              </a>
            )}
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(application.id)}
              title="Delete application"
            >
              <Trash2 size={14} />
            </button>
            <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close drawer">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'details' ? 'active' : ''}`}
            onClick={() => setTab('details')}
          >
            <FileText size={14} />
            <span>Details &amp; Timeline</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'ai' ? 'active' : ''}`}
            onClick={() => setTab('ai')}
          >
            <Sparkles size={14} />
            <span>AI Match</span>
            {typeof ai?.matchScore === 'number' && (
              <span className="pill pill-applied" style={{ padding: '1px 7px', fontSize: 10 }}>
                {ai.matchScore}%
              </span>
            )}
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'outreach' ? 'active' : ''}`}
            onClick={() => setTab('outreach')}
          >
            <Mail size={14} />
            <span>Cover Letter &amp; DM</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'prep' ? 'active' : ''}`}
            onClick={() => setTab('prep')}
          >
            <MessageSquare size={14} />
            <span>Mock Interview</span>
          </button>
        </div>

        <div className="drawer-body">
          {tab === 'details' && (
            <form onSubmit={handleSaveDetails} className="form-grid">
              <div>
                <label className="field-label">Company</label>
                <input
                  className="input"
                  value={draft.company || ''}
                  onChange={(e) => updateDraftField('company', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Role</label>
                <input
                  className="input"
                  value={draft.role || ''}
                  onChange={(e) => updateDraftField('role', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Pipeline Status</label>
                <select
                  className="select"
                  value={draft.status}
                  onChange={(e) => updateDraftField('status', e.target.value)}
                >
                  {STATUS_META.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">Priority</label>
                <select
                  className="select"
                  value={draft.priority}
                  onChange={(e) => updateDraftField('priority', e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">Work Mode</label>
                <select
                  className="select"
                  value={draft.workMode}
                  onChange={(e) => updateDraftField('workMode', e.target.value)}
                >
                  {WORK_MODES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">Location</label>
                <input
                  className="input"
                  value={draft.location || ''}
                  onChange={(e) => updateDraftField('location', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Salary Range</label>
                <input
                  className="input"
                  value={draft.salaryRange || ''}
                  onChange={(e) => updateDraftField('salaryRange', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Applied Date</label>
                <input
                  type="date"
                  className="input"
                  value={draft.appliedDate || ''}
                  onChange={(e) => updateDraftField('appliedDate', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Next Interview Date</label>
                <input
                  type="date"
                  className="input"
                  value={draft.interviewDate || ''}
                  onChange={(e) => updateDraftField('interviewDate', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Interview Stage / Round</label>
                <input
                  className="input"
                  placeholder="e.g. Technical Round 1"
                  value={draft.interviewStage || ''}
                  onChange={(e) => updateDraftField('interviewStage', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Follow-Up Reminder Date</label>
                <input
                  type="date"
                  className="input"
                  value={draft.followUpDate || ''}
                  onChange={(e) => updateDraftField('followUpDate', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Recruiter / Contact Name</label>
                <input
                  className="input"
                  value={draft.contactName || ''}
                  onChange={(e) => updateDraftField('contactName', e.target.value)}
                />
              </div>
              <div className="form-full">
                <label className="field-label">Contact Email</label>
                <input
                  className="input"
                  value={draft.contactEmail || ''}
                  onChange={(e) => updateDraftField('contactEmail', e.target.value)}
                />
              </div>
              <div className="form-full">
                <label className="field-label">Job URL</label>
                <input
                  className="input"
                  value={draft.jobUrl || ''}
                  onChange={(e) => updateDraftField('jobUrl', e.target.value)}
                />
              </div>
              <div className="form-full">
                <label className="field-label">Job Description</label>
                <textarea
                  className="textarea"
                  value={draft.jobDescription || ''}
                  onChange={(e) => updateDraftField('jobDescription', e.target.value)}
                />
              </div>
              <div className="form-full">
                <label className="field-label">Interview / Prep Notes</label>
                <textarea
                  className="textarea"
                  value={draft.notes || ''}
                  onChange={(e) => updateDraftField('notes', e.target.value)}
                />
              </div>
              <div className="form-full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={busyAction === 'save'}>
                  <Save size={15} />
                  <span>{busyAction === 'save' ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          )}

          {tab === 'ai' && (
            <div>
              <div style={{ marginBottom: 14 }}>
                <label className="field-label">Job Description Used for Analysis</label>
                <textarea
                  className="textarea"
                  style={{ minHeight: 95 }}
                  value={draft.jobDescription || ''}
                  onChange={(e) => updateDraftField('jobDescription', e.target.value)}
                  placeholder="Paste the target job description..."
                />
                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
                  {ai && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => onOpenResumePrint(application)}
                    >
                      <Printer size={15} />
                      <span>Tailored Resume PDF</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busyAction === 'analyze'}
                    onClick={handleRunAiMatch}
                  >
                    <Sparkles size={15} />
                    <span>
                      {busyAction === 'analyze'
                        ? 'Analyzing Resume vs JD...'
                        : ai
                          ? 'Re-run AI Match'
                          : 'Run AI Match Analysis'}
                    </span>
                  </button>
                </div>
              </div>

              {ai ? (
                <div>
                  <div className="score-banner">
                    <ScoreGauge score={ai.matchScore} />
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 800 }}>{ai.readinessLabel}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                        Engine: {ai.provider || 'Career AI'}
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <div className="field-label">Matched Skills ({ai.matchedSkills?.length || 0})</div>
                    <div className="chip-list">
                      {(ai.matchedSkills || []).length > 0 ? (
                        ai.matchedSkills.map((skill) => (
                          <span key={skill} className="chip chip-match">
                            ✓ {skill}
                          </span>
                        ))
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                          No direct skill matches detected yet.
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <div className="field-label">Missing / Gap Keywords ({ai.missingSkills?.length || 0})</div>
                    <div className="chip-list">
                      {(ai.missingSkills || []).length > 0 ? (
                        ai.missingSkills.map((skill) => (
                          <span key={skill} className="chip chip-missing">
                            + {skill}
                          </span>
                        ))
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--success)' }}>
                          Great coverage — no major skill gaps detected!
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <div className="field-label">ATS Recommendations</div>
                    <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-muted)' }}>
                      {(ai.recommendations || []).map((rec, i) => (
                        <li key={i} style={{ marginBottom: 6 }}>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {ai.rewrittenBullets?.length > 0 && (
                    <div>
                      <div className="field-label">Tailored Resume Bullet Ideas</div>
                      {ai.rewrittenBullets.map((bullet, idx) => (
                        <div
                          key={idx}
                          className="question-card"
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: 10,
                          }}
                        >
                          <span style={{ fontSize: 13 }}>{bullet}</span>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => handleCopy(`bullet-${idx}`, bullet)}
                          >
                            {copiedKey === `bullet-${idx}` ? <Check size={13} /> : <Copy size={13} />}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="card" style={{ padding: 22, textAlign: 'center', color: 'var(--text-soft)' }}>
                  Click <strong>Run AI Match Analysis</strong> above to compare your Master Resume against this job.
                </div>
              )}
            </div>
          )}

          {tab === 'outreach' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div className="preset-strip" style={{ marginBottom: 0 }}>
                  {['professional', 'enthusiastic', 'concise'].map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="preset-btn"
                      style={
                        tone === option
                          ? {
                              borderColor: 'var(--primary)',
                              color: 'var(--primary)',
                              background: 'var(--primary-soft)',
                            }
                          : undefined
                      }
                      onClick={() => setTone(option)}
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)} Tone
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busyAction === 'outreach'}
                  onClick={handleRunOutreach}
                >
                  <Sparkles size={15} />
                  <span>
                    {busyAction === 'outreach'
                      ? 'Generating...'
                      : application.coverLetter
                        ? 'Regenerate Cover Letter & DM'
                        : 'Generate Cover Letter & DM'}
                  </span>
                </button>
              </div>

              <div style={{ marginBottom: 18 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <label className="field-label" style={{ margin: 0 }}>
                    Tailored Cover Letter
                  </label>
                  {application.coverLetter && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleCopy('cover', application.coverLetter)}
                    >
                      {copiedKey === 'cover' ? <Check size={13} /> : <Copy size={13} />}
                      <span>Copy</span>
                    </button>
                  )}
                </div>
                <textarea
                  className="textarea"
                  style={{ minHeight: 230 }}
                  value={application.coverLetter || ''}
                  readOnly
                  placeholder="Click Generate to craft a customized cover letter for this role..."
                />
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <label className="field-label" style={{ margin: 0 }}>
                    LinkedIn Recruiter Cold DM
                  </label>
                  {application.outreachMessage && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleCopy('dm', application.outreachMessage)}
                    >
                      {copiedKey === 'dm' ? <Check size={13} /> : <Copy size={13} />}
                      <span>Copy</span>
                    </button>
                  )}
                </div>
                <textarea
                  className="textarea"
                  style={{ minHeight: 95 }}
                  value={application.outreachMessage || ''}
                  readOnly
                  placeholder="A crisp LinkedIn DM will appear here..."
                />
              </div>
            </div>
          )}

          {tab === 'prep' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Practice your answers below &amp; get instant AI scoring (/10) and coaching feedback.
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busyAction === 'prep'}
                  onClick={handleRunPrep}
                >
                  <Sparkles size={15} />
                  <span>
                    {busyAction === 'prep'
                      ? 'Preparing...'
                      : prep?.technicalQuestions?.length
                        ? 'Refresh Prep'
                        : 'Generate Interview Prep'}
                  </span>
                </button>
              </div>

              {prep?.technicalQuestions?.length > 0 ? (
                <div>
                  <div className="field-label">Technical Questions</div>
                  {prep.technicalQuestions.map((q, idx) =>
                    renderQuestionBlock(q, `tech-${idx}`, 'var(--primary)')
                  )}

                  <div className="field-label" style={{ marginTop: 18 }}>
                    Behavioral (STAR) Questions
                  </div>
                  {(prep.behavioralQuestions || []).map((q, idx) =>
                    renderQuestionBlock(q, `beh-${idx}`, 'var(--violet)')
                  )}

                  <div className="field-label" style={{ marginTop: 18 }}>
                    Smart Questions to Ask the Interviewer
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-muted)' }}>
                    {(prep.questionsToAsk || []).map((q, idx) => (
                      <li key={idx} style={{ marginBottom: 6 }}>
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="card" style={{ padding: 22, textAlign: 'center', color: 'var(--text-soft)' }}>
                  Click <strong>Generate Interview Prep</strong> to get custom technical questions, AI answer scoring, and STAR tips.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
