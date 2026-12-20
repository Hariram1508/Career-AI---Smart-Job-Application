import { Save, Upload } from 'lucide-react';
import { useState } from 'react';

function createInitialForm(profile) {
  return {
    fullName: profile?.fullName || '',
    headline: profile?.headline || '',
    targetRole: profile?.targetRole || '',
    yearsExperience: profile?.yearsExperience || '',
    skillsText: Array.isArray(profile?.skills) ? profile.skills.join(', ') : '',
    portfolioUrl: profile?.portfolioUrl || '',
    linkedinUrl: profile?.linkedinUrl || '',
    resumeText: profile?.resumeText || '',
  };
}

export function ResumeProfilePanel({ profile, onSave, onToast }) {
  const [form, setForm] = useState(() => createInitialForm(profile));
  const [saving, setSaving] = useState(false);

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setForm((prev) => ({ ...prev, resumeText: text }));
    onToast(`Loaded ${file.name} into resume editor`);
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
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        portfolioUrl: form.portfolioUrl,
        linkedinUrl: form.linkedinUrl,
        resumeText: form.resumeText,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="panel-header">
        <div>
          <h2>Master Resume &amp; Candidate Profile</h2>
          <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
            Used automatically across all AI Match checks, Cover Letters, and Interview Prep.
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={15} />
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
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
          <div>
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
                Master Resume Text
              </label>
              <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <span>Import .txt / .md</span>
                <input
                  type="file"
                  accept=".txt,.md"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </label>
            </div>
            <textarea
              className="textarea"
              style={{ minHeight: 280, fontFamily: 'var(--font-mono)', fontSize: 12.5 }}
              value={form.resumeText}
              onChange={(e) => setForm({ ...form, resumeText: e.target.value })}
              placeholder="Paste your full resume content here..."
            />
          </div>
        </div>
      </div>
    </form>
  );
}
