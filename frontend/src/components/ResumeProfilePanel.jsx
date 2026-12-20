import { CheckCircle2, Circle, Printer, Save, Upload } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api';

function createInitialForm(profile) {
  return {
    fullName: profile?.fullName || '',
    headline: profile?.headline || '',
    targetRole: profile?.targetRole || '',
    yearsExperience: profile?.yearsExperience || '',
    skillsText: Array.isArray(profile?.skills) ? profile.skills.join(', ') : '',
    portfolioUrl: profile?.portfolioUrl || '',
    linkedinUrl: profile?.linkedinUrl || '',
    weeklyGoal: profile?.weeklyGoal || 5,
    resumeText: profile?.resumeText || '',
  };
}

export function ResumeProfilePanel({ profile, onSave, onOpenResumePrint, onToast }) {
  const [form, setForm] = useState(() => createInitialForm(profile));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const parsedSkills = form.skillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const wordCount = form.resumeText.trim()
    ? form.resumeText.trim().split(/\s+/).length
    : 0;

  const checks = [
    {
      label: 'Quantified impact metrics (%, +, ₹/$)',
      passed: /(\d+%|\d+\+|\$\d+|₹\d+|\d+x)/i.test(form.resumeText),
    },
    {
      label: '5+ core technical skills listed',
      passed: parsedSkills.length >= 5,
    },
    {
      label: 'Substantial resume detail (120+ words)',
      passed: wordCount >= 120,
    },
    {
      label: 'Portfolio or LinkedIn link added',
      passed: Boolean(form.portfolioUrl.trim() || form.linkedinUrl.trim()),
    },
  ];

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const parsed = await api.parseResumeFile(file);
      const mergedSkills = Array.from(new Set([...parsedSkills, ...(parsed.extractedSkills || [])]));
      setForm((prev) => ({
        ...prev,
        resumeText: parsed.text,
        skillsText: mergedSkills.join(', '),
      }));
      onToast(
        `Parsed ${parsed.fileName} (${parsed.wordCount} words, ${parsed.extractedSkills.length} skills detected)`
      );
    } catch (err) {
      onToast(err.message, true);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        fullName: form.fullName,
        headline: form.headline,
        targetRole: form.targetRole,
        yearsExperience: form.yearsExperience,
        skills: parsedSkills,
        portfolioUrl: form.portfolioUrl,
        linkedinUrl: form.linkedinUrl,
        weeklyGoal: Number(form.weeklyGoal) || 5,
        resumeText: form.resumeText,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="two-col-lab fade-in">
      <div className="card">
        <div className="panel-header">
          <div>
            <h2>Master Resume &amp; Candidate Profile</h2>
            <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
              Upload a PDF, DOCX, or TXT resume to auto-extract text &amp; skills.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-sm" onClick={() => onOpenResumePrint(null)}>
              <Printer size={14} />
              <span>Export PDF</span>
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </div>

        <div className="panel-body">
          <div className="form-grid">
            <div>
              <label className="field-label">Full Name</label>
              <input
                className="input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Target Role</label>
              <input
                className="input"
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Headline</label>
              <input
                className="input"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Weekly Application Goal</label>
              <input
                type="number"
                min={1}
                max={50}
                className="input"
                value={form.weeklyGoal}
                onChange={(e) => setForm({ ...form, weeklyGoal: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Experience</label>
              <input
                className="input"
                placeholder="e.g. 2 years"
                value={form.yearsExperience}
                onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Portfolio / GitHub URL</label>
              <input
                className="input"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              />
            </div>
            <div className="form-full">
              <label className="field-label">LinkedIn URL</label>
              <input
                className="input"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              />
            </div>
            <div className="form-full">
              <label className="field-label">Core Skills (comma-separated)</label>
              <input
                className="input"
                value={form.skillsText}
                onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                placeholder="React, TypeScript, Node.js, Express, MongoDB"
              />
            </div>

            <div className="form-full">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <label className="field-label" style={{ margin: 0 }}>
                  Master Resume Text ({wordCount} words)
                </label>
                <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} />
                  <span>{uploading ? 'Parsing...' : 'Upload PDF / DOCX / TXT'}</span>
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt,.md"
                    style={{ display: 'none' }}
                    disabled={uploading}
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
              <textarea
                className="textarea"
                style={{ minHeight: 280, fontFamily: 'var(--font-mono)', fontSize: 12.5 }}
                value={form.resumeText}
                onChange={(e) => setForm({ ...form, resumeText: e.target.value })}
                placeholder="Paste your full resume or upload a PDF/DOCX file above..."
              />
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card">
          <div className="panel-header">
            <h2>ATS Readiness Checklist</h2>
            <span className="pill pill-applied">
              {checks.filter((c) => c.passed).length}/{checks.length} Passed
            </span>
          </div>
          <div className="panel-body">
            {checks.map((item) => (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 0',
                  borderBottom: '1px solid var(--border)',
                  fontSize: 13,
                }}
              >
                {item.passed ? (
                  <CheckCircle2 size={17} color="var(--success)" />
                ) : (
                  <Circle size={17} color="var(--text-soft)" />
                )}
                <span style={{ color: item.passed ? 'var(--text)' : 'var(--text-soft)' }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="panel-header">
            <h2>Parsed Skill Tags ({parsedSkills.length})</h2>
          </div>
          <div className="panel-body">
            <div className="chip-list">
              {parsedSkills.length > 0 ? (
                parsedSkills.map((skill) => (
                  <span key={skill} className="chip chip-neutral">
                    {skill}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: 12.5, color: 'var(--text-soft)' }}>
                  Upload a resume or enter comma-separated skills to preview your skill tags.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
