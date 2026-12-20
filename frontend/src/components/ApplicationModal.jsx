import { Link2, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api';
import { PRIORITIES, STATUS_META, WORK_MODES } from '../constants';

const INITIAL_FORM = {
  company: '',
  role: '',
  status: 'applied',
  workMode: 'hybrid',
  location: '',
  salaryRange: '',
  jobUrl: '',
  appliedDate: new Date().toISOString().slice(0, 10),
  interviewDate: '',
  interviewStage: '',
  followUpDate: '',
  priority: 'medium',
  contactName: '',
  contactEmail: '',
  jobDescription: '',
  notes: '',
};

export function ApplicationModal({ onClose, onCreate, onToast }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleAutoFillUrl() {
    if (!form.jobUrl.trim()) {
      setError('Paste a job posting URL first to auto-fill.');
      return;
    }
    setExtracting(true);
    setError('');
    try {
      const { extracted } = await api.extractJobUrl(form.jobUrl.trim());
      setForm((prev) => ({
        ...prev,
        company: prev.company || extracted.company || '',
        role: prev.role || extracted.role || '',
        jobDescription: prev.jobDescription || extracted.jobDescription || '',
      }));
      onToast?.('Auto-filled details from job URL');
    } catch (err) {
      setError(err.message);
    } finally {
      setExtracting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      setError('Company name and role title are required.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreate(form, { autoAnalyze: autoAnalyze && Boolean(form.jobDescription.trim()) });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="backdrop-center" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div>
            <h2>Add Job Application</h2>
            <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
              Paste a job URL to auto-fill or enter details manually.
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="panel-body">
          {error && (
            <div
              style={{
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                padding: '9px 12px',
                borderRadius: 8,
                marginBottom: 14,
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}

          <div className="form-grid">
            <div className="form-full">
              <label className="field-label">Job Posting URL (Optional Auto-Fill)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  placeholder="https://careers.company.com/job/..."
                  value={form.jobUrl}
                  onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ whiteSpace: 'nowrap' }}
                  disabled={extracting}
                  onClick={handleAutoFillUrl}
                >
                  <Link2 size={14} />
                  <span>{extracting ? 'Fetching...' : 'Auto-Fill'}</span>
                </button>
              </div>
            </div>

            <div>
              <label className="field-label">Company *</label>
              <input
                className="input"
                placeholder="e.g. Stripe, Zoho, Google"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="field-label">Role Title *</label>
              <input
                className="input"
                placeholder="e.g. Full-Stack Engineer"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="field-label">Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {STATUS_META.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Work Mode</label>
              <select
                className="select"
                value={form.workMode}
                onChange={(e) => setForm({ ...form, workMode: e.target.value })}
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
                placeholder="e.g. Chennai / Remote"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label">Salary / Compensation</label>
              <input
                className="input"
                placeholder="e.g. ₹14L – ₹20L"
                value={form.salaryRange}
                onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label">Priority</label>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Applied Date</label>
              <input
                type="date"
                className="input"
                value={form.appliedDate}
                onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label">Interview Date (Optional)</label>
              <input
                type="date"
                className="input"
                value={form.interviewDate}
                onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label">Follow-Up Reminder Date</label>
              <input
                type="date"
                className="input"
                value={form.followUpDate}
                onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
              />
            </div>

            <div className="form-full">
              <label className="field-label">Job Description (Recommended for AI Match &amp; Prep)</label>
              <textarea
                className="textarea"
                placeholder="Paste the job requirements and skills here..."
                value={form.jobDescription}
                onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
              />
            </div>

            <div className="form-full">
              <label className="field-label">Notes</label>
              <textarea
                className="textarea"
                style={{ minHeight: 70 }}
                placeholder="Referral details, recruiter contact, prep reminders..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="form-full">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={autoAnalyze}
                  onChange={(e) => setAutoAnalyze(e.target.checked)}
                />
                <span>Automatically run AI Resume Match if Job Description is provided</span>
              </label>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 10,
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid var(--border)',
            }}
          >
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Sparkles size={15} />
              <span>{submitting ? 'Saving...' : 'Save Application'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
