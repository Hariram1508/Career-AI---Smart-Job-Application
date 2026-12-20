import { Printer, X } from 'lucide-react';

export function ResumePrintModal({ profile, application, onClose }) {
  const ai = application?.aiAnalysis;
  const highlightedSkills = Array.from(
    new Set([...(ai?.matchedSkills || []), ...(profile?.skills || [])])
  );

  return (
    <div className="backdrop-center print-overlay" onClick={onClose}>
      <div className="modal print-modal" style={{ maxWidth: 820 }} onClick={(e) => e.stopPropagation()}>
        <div className="panel-header no-print">
          <div>
            <h2>
              Tailored ATS Resume Preview
              {application ? ` — ${application.company}` : ''}
            </h2>
            <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
              Optimized for ATS readability. Click Print / Save as PDF to export.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
              <Printer size={14} />
              <span>Print / Save as PDF</span>
            </button>
            <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close preview">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="resume-sheet">
          <div className="resume-sheet-head">
            <h1>{profile?.fullName || 'Candidate Name'}</h1>
            <div className="resume-sheet-sub">
              {application?.role || profile?.targetRole || profile?.headline || 'Software Engineer'}
            </div>
            <div className="resume-sheet-links">
              {profile?.portfolioUrl && <span>{profile.portfolioUrl}</span>}
              {profile?.linkedinUrl && <span>• {profile.linkedinUrl}</span>}
              {profile?.yearsExperience && <span>• {profile.yearsExperience} experience</span>}
            </div>
          </div>

          {highlightedSkills.length > 0 && (
            <section className="resume-sheet-sec">
              <h3>CORE SKILLS</h3>
              <p>{highlightedSkills.join(' • ')}</p>
            </section>
          )}

          {ai?.rewrittenBullets?.length > 0 && (
            <section className="resume-sheet-sec">
              <h3>ROLE-TAILORED HIGHLIGHTS ({application.company.toUpperCase()})</h3>
              <ul>
                {ai.rewrittenBullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="resume-sheet-sec">
            <h3>EXPERIENCE &amp; BACKGROUND</h3>
            <pre className="resume-sheet-pre">
              {profile?.resumeText || 'Add your Master Resume in My Resume & Profile to preview here.'}
            </pre>
          </section>
        </div>
      </div>
    </div>
  );
}
