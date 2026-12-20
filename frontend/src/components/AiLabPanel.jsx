import { BookmarkPlus, Check, Copy, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api';
import { ScoreGauge } from './ScoreGauge';

const JD_PRESETS = [
  {
    label: 'Full-Stack React + Node',
    company: 'Atlassian',
    role: 'Full-Stack Software Engineer',
    jobDescription:
      'Seeking a Full-Stack Software Engineer with strong experience in React, TypeScript, Node.js, REST APIs, PostgreSQL or MongoDB, Docker, CI/CD, and automated testing (Jest/Playwright).',
  },
  {
    label: 'Frontend UI Engineer',
    company: 'Figma',
    role: 'Frontend Product Engineer',
    jobDescription:
      'Build fast, accessible design systems and interactive web applications using React, TypeScript, CSS architecture, Performance Optimization, Accessibility (WCAG), and Vitest.',
  },
  {
    label: 'AI Product Engineer',
    company: 'Anthropic',
    role: 'Applied AI Engineer',
    jobDescription:
      'Design and ship LLM-powered developer workflows, RAG pipelines, prompt engineering evaluations, TypeScript/Python services, and streaming React user interfaces.',
  },
];

export function AiLabPanel({ profile, onSaveToTracker, onToast }) {
  const [company, setCompany] = useState(JD_PRESETS[0].company);
  const [role, setRole] = useState(JD_PRESETS[0].role);
  const [jobDescription, setJobDescription] = useState(JD_PRESETS[0].jobDescription);
  const [customResumeText, setCustomResumeText] = useState(null);
  const resumeText = customResumeText ?? profile?.resumeText ?? '';
  const [tone, setTone] = useState('professional');
  const [busy, setBusy] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [outreachResult, setOutreachResult] = useState(null);
  const [prepResult, setPrepResult] = useState(null);
  const [activeResultTab, setActiveResultTab] = useState('match');
  const [copied, setCopied] = useState('');

  function applyPreset(preset) {
    setCompany(preset.company);
    setRole(preset.role);
    setJobDescription(preset.jobDescription);
    onToast(`Loaded ${preset.label} preset`);
  }

  async function runMatch() {
    setBusy('match');
    try {
      const { aiAnalysis } = await api.analyzeStandalone({
        company,
        role,
        jobDescription,
        resumeText,
      });
      setMatchResult(aiAnalysis);
      setActiveResultTab('match');
    } catch (err) {
      onToast(err.message, true);
    } finally {
      setBusy('');
    }
  }

  async function runOutreach() {
    setBusy('outreach');
    try {
      const data = await api.generateStandaloneOutreach({
        company,
        role,
        jobDescription,
        resumeText,
        tone,
      });
      setOutreachResult(data);
      setActiveResultTab('outreach');
    } catch (err) {
      onToast(err.message, true);
    } finally {
      setBusy('');
    }
  }

  async function runPrep() {
    setBusy('prep');
    try {
      const { interviewPrep } = await api.generateStandalonePrep({
        company,
        role,
        jobDescription,
        resumeText,
      });
      setPrepResult(interviewPrep);
      setActiveResultTab('prep');
    } catch (err) {
      onToast(err.message, true);
    } finally {
      setBusy('');
    }
  }

  async function handleSaveApplication() {
    setBusy('save');
    try {
      await onSaveToTracker({
        company: company.trim() || 'Target Company',
        role: role.trim() || 'Software Engineer',
        status: 'wishlist',
        priority: 'medium',
        jobDescription,
        aiAnalysis: matchResult || null,
        coverLetter: outreachResult?.coverLetter || '',
        outreachMessage: outreachResult?.outreachMessage || '',
        interviewPrep: prepResult || {
          technicalQuestions: [],
          behavioralQuestions: [],
          questionsToAsk: [],
          provider: '',
          generatedAt: '',
        },
      });
    } finally {
      setBusy('');
    }
  }

  async function copyText(key, text) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    onToast('Copied to clipboard');
    setTimeout(() => setCopied(''), 1800);
  }

  return (
    <div className="two-col-lab fade-in">
      <div className="card">
        <div className="panel-header">
          <h2>AI Career Workbench</h2>
          <button
            type="button"
            className="btn btn-sm"
            disabled={busy === 'save'}
            onClick={handleSaveApplication}
          >
            <BookmarkPlus size={14} />
            <span>{busy === 'save' ? 'Saving...' : 'Save to Tracker'}</span>
          </button>
        </div>

        <div className="panel-body">
          <div className="field-label">Quick Sample Presets</div>
          <div className="preset-strip">
            {JD_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="preset-btn"
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="form-grid" style={{ marginBottom: 14 }}>
            <div>
              <label className="field-label">Target Company</label>
              <input
                className="input"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Target Role</label>
              <input className="input" value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="field-label">Job Description</label>
            <textarea
              className="textarea"
              style={{ minHeight: 115 }}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste any job posting here..."
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="field-label">Resume Text (Auto-filled from My Resume)</label>
            <textarea
              className="textarea"
              style={{ minHeight: 140 }}
              value={resumeText}
              onChange={(e) => setCustomResumeText(e.target.value)}
              placeholder="Paste your resume text..."
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={Boolean(busy)}
              onClick={runMatch}
            >
              <Sparkles size={15} />
              <span>{busy === 'match' ? 'Analyzing...' : 'Check ATS Match'}</span>
            </button>

            <button type="button" className="btn" disabled={Boolean(busy)} onClick={runOutreach}>
              {busy === 'outreach' ? 'Drafting...' : 'Draft Cover Letter & DM'}
            </button>

            <button type="button" className="btn" disabled={Boolean(busy)} onClick={runPrep}>
              {busy === 'prep' ? 'Generating...' : 'Mock Interview Prep'}
            </button>

            <select
              className="select"
              style={{ width: 135, marginLeft: 'auto' }}
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              aria-label="Cover letter tone"
            >
              <option value="professional">Professional</option>
              <option value="enthusiastic">Enthusiastic</option>
              <option value="concise">Concise</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="tabs" style={{ borderRadius: '14px 14px 0 0' }}>
          <button
            type="button"
            className={`tab-btn ${activeResultTab === 'match' ? 'active' : ''}`}
            onClick={() => setActiveResultTab('match')}
          >
            ATS Match Report
          </button>
          <button
            type="button"
            className={`tab-btn ${activeResultTab === 'outreach' ? 'active' : ''}`}
            onClick={() => setActiveResultTab('outreach')}
          >
            Cover Letter &amp; DM
          </button>
          <button
            type="button"
            className={`tab-btn ${activeResultTab === 'prep' ? 'active' : ''}`}
            onClick={() => setActiveResultTab('prep')}
          >
            Interview Prep
          </button>
        </div>

        <div className="panel-body">
          {activeResultTab === 'match' && (
            matchResult ? (
              <div>
                <div className="score-banner">
                  <ScoreGauge score={matchResult.matchScore} />
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 800 }}>{matchResult.readinessLabel}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {matchResult.provider}
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div className="field-label">Matched Skills</div>
                  <div className="chip-list">
                    {matchResult.matchedSkills.map((s) => (
                      <span key={s} className="chip chip-match">
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div className="field-label">Missing Keywords</div>
                  <div className="chip-list">
                    {matchResult.missingSkills.map((s) => (
                      <span key={s} className="chip chip-missing">
                        + {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div className="field-label">Actionable Recommendations</div>
                  <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-muted)' }}>
                    {matchResult.recommendations.map((r, i) => (
                      <li key={i} style={{ marginBottom: 6 }}>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="field-label">Rewritten Bullet Suggestions</div>
                {matchResult.rewrittenBullets.map((b, i) => (
                  <div key={i} className="question-card" style={{ fontSize: 13 }}>
                    {b}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--text-soft)', padding: '26px 0', textAlign: 'center' }}>
                Click <strong>Check ATS Match</strong> to see your match score, missing keywords, and rewritten bullets.
              </div>
            )
          )}

          {activeResultTab === 'outreach' && (
            outreachResult ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label className="field-label" style={{ margin: 0 }}>
                    Cover Letter
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => copyText('lab-cover', outreachResult.coverLetter)}
                  >
                    {copied === 'lab-cover' ? <Check size={13} /> : <Copy size={13} />}
                    <span>Copy</span>
                  </button>
                </div>
                <textarea
                  className="textarea"
                  style={{ minHeight: 220, marginBottom: 14 }}
                  value={outreachResult.coverLetter}
                  readOnly
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label className="field-label" style={{ margin: 0 }}>
                    LinkedIn Recruiter DM
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => copyText('lab-dm', outreachResult.outreachMessage)}
                  >
                    {copied === 'lab-dm' ? <Check size={13} /> : <Copy size={13} />}
                    <span>Copy</span>
                  </button>
                </div>
                <textarea
                  className="textarea"
                  style={{ minHeight: 90 }}
                  value={outreachResult.outreachMessage}
                  readOnly
                />
              </div>
            ) : (
              <div style={{ color: 'var(--text-soft)', padding: '26px 0', textAlign: 'center' }}>
                Click <strong>Draft Cover Letter &amp; DM</strong> to generate tailored outreach messages.
              </div>
            )
          )}

          {activeResultTab === 'prep' && (
            prepResult ? (
              <div>
                <div className="field-label">Technical Questions</div>
                {prepResult.technicalQuestions.map((q, i) => (
                  <div key={i} className="question-card">
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
                      {q.focusArea}
                    </div>
                    <h4>{q.question}</h4>
                    <div className="question-tip">Tip: {q.tip}</div>
                  </div>
                ))}

                <div className="field-label" style={{ marginTop: 16 }}>
                  Behavioral Questions
                </div>
                {prepResult.behavioralQuestions.map((q, i) => (
                  <div key={i} className="question-card">
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--violet)', marginBottom: 4 }}>
                      {q.focusArea}
                    </div>
                    <h4>{q.question}</h4>
                    <div className="question-tip">Tip: {q.tip}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--text-soft)', padding: '26px 0', textAlign: 'center' }}>
                Click <strong>Mock Interview Prep</strong> to get custom technical and behavioral questions.
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
