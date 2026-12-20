import { Briefcase, CheckCircle2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api';

export function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy('submit');
    try {
      const res =
        mode === 'register'
          ? await api.register({ name, email, password })
          : await api.login({ email, password });
      onAuthenticated(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  async function handleDemo() {
    setError('');
    setBusy('demo');
    try {
      const res = await api.loginDemo();
      onAuthenticated(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="auth-page fade-in">
      <div className="auth-grid">
        <div className="auth-hero">
          <div className="brand" style={{ borderBottom: 'none', paddingBottom: 8, marginBottom: 8 }}>
            <div className="brand-icon">
              <Briefcase size={22} />
            </div>
            <div>
              <div className="brand-title" style={{ fontSize: 22 }}>
                Career AI
              </div>
              <div className="brand-sub">Smart Job Tracker &amp; AI Career Copilot</div>
            </div>
          </div>

          <h1 style={{ fontSize: 32, lineHeight: 1.15, margin: '12px 0 12px', fontWeight: 800 }}>
            Track every application. Tailor your resume with AI.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: 14.5, maxWidth: 460, marginBottom: 22 }}>
            Manage your job pipeline with drag-and-drop Kanban, parse PDF/DOCX resumes, auto-fill job links, and practice mock interviews with instant AI scoring.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              'PDF & DOCX resume parser with instant skill extraction',
              'ATS match score, missing keywords & printable tailored PDF',
              'Interactive mock interview evaluator with coaching feedback',
              'Interview timelines, follow-up reminders & weekly goals',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5 }}>
                <CheckCircle2 size={17} color="#34d399" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card auth-card">
          <div className="tabs" style={{ borderRadius: '14px 14px 0 0', padding: '10px 20px' }}>
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="panel-body" style={{ padding: 24 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>
              {mode === 'register' ? 'Create your Career AI workspace' : 'Welcome back'}
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 12.5, color: 'var(--text-soft)' }}>
              {mode === 'register'
                ? 'Your applications and master resume stay private to your account.'
                : 'Sign in to access your job pipeline, resume, and AI copilot.'}
            </p>

            {error && (
              <div
                style={{
                  background: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  padding: '9px 12px',
                  borderRadius: 9,
                  fontSize: 12.5,
                  marginBottom: 14,
                }}
              >
                {error}
              </div>
            )}

            {mode === 'register' && (
              <div style={{ marginBottom: 12 }}>
                <label className="field-label">Full Name</label>
                <input
                  className="input"
                  placeholder="e.g. Aarav Krishnan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <label className="field-label">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label className="field-label">Password</label>
              <input
                type="password"
                className="input"
                placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '10px 14px' }}
              disabled={Boolean(busy)}
            >
              {busy === 'submit'
                ? 'Please wait...'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Sign In'}
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                margin: '16px 0',
                color: 'var(--text-soft)',
                fontSize: 12,
              }}
            >
              <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span>OR</span>
              <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>

            <button
              type="button"
              className="btn"
              style={{ width: '100%', padding: '10px 14px' }}
              disabled={Boolean(busy)}
              onClick={handleDemo}
            >
              <Sparkles size={15} color="var(--primary)" />
              <span>
                {busy === 'demo' ? 'Opening Demo Workspace...' : 'Try 1-Click Demo Workspace'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
