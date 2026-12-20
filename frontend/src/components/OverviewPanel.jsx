import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  STATUS_META,
  companyGradient,
  companyInitials,
  scoreTierClass,
} from '../constants';

export function OverviewPanel({
  stats,
  applications,
  profile,
  onSelectApp,
  onNavigate,
  onOpenNew,
}) {
  const total = stats?.total || 0;
  const interviews = stats?.byStatus?.interview || 0;
  const offers = stats?.byStatus?.offer || 0;
  const avgMatch = stats?.avgMatchScore;
  const responseRate = stats?.responseRate ?? 0;

  const recentApps = applications.slice(0, 5);
  const unanalyzed = applications.filter((a) => !a.aiAnalysis && a.jobDescription);
  const topMissing = stats?.topMissingSkills || [];
  const topMatched = stats?.topMatchedSkills || [];

  return (
    <div className="fade-in">
      <div className="hero-banner">
        <div>
          <h2 className="hero-title">
            Welcome back{profile?.fullName ? `, ${profile.fullName.split(' ')[0]}` : ''} 👋
          </h2>
          <p className="hero-sub">
            {interviews > 0
              ? `You have ${interviews} active interview(s) in motion. Keep your momentum sharp with tailored prep and ATS checks.`
              : 'Track target roles, spot resume skill gaps, and draft recruiter-ready outreach in seconds.'}
          </p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-hero-light" onClick={onOpenNew}>
            <Plus size={15} />
            <span>Add Job</span>
          </button>
          <button
            type="button"
            className="btn btn-hero-ghost"
            onClick={() => onNavigate('lab')}
          >
            <Sparkles size={15} />
            <span>Open AI Lab</span>
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Total Applications</span>
            <span className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              <Briefcase size={17} />
            </span>
          </div>
          <div className="kpi-value">{total}</div>
          <div className="kpi-foot">
            {stats?.byStatus?.wishlist || 0} wishlist • {stats?.byStatus?.applied || 0} applied
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Active Interviews</span>
            <span className="kpi-icon" style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}>
              <Target size={17} />
            </span>
          </div>
          <div className="kpi-value">{interviews}</div>
          <div className="kpi-foot">{offers} offer(s) received</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Response Rate</span>
            <span className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
              <TrendingUp size={17} />
            </span>
          </div>
          <div className="kpi-value">{responseRate}%</div>
          <div className="kpi-foot">Interviews + offers vs submitted</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Avg AI Match</span>
            <span className="kpi-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
              <Award size={17} />
            </span>
          </div>
          <div className="kpi-value">{avgMatch !== null && avgMatch !== undefined ? `${avgMatch}%` : '—'}</div>
          <div className="kpi-foot">{stats?.scoredCount || 0} role(s) scored by AI</div>
        </div>
      </div>

      {unanalyzed.length > 0 && (
        <div
          className="card"
          style={{
            padding: '14px 18px',
            marginBottom: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            background: 'linear-gradient(90deg, var(--primary-soft), var(--surface))',
            borderColor: 'rgba(59, 130, 246, 0.35)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={18} color="var(--primary)" />
            <div>
              <strong style={{ fontSize: 13 }}>
                {unanalyzed.length} job(s) ready for instant AI Resume Match
              </strong>
              <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                Analyze {unanalyzed[0].company} ({unanalyzed[0].role}) to uncover missing ATS skills &amp; tailor bullets.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onSelectApp(unanalyzed[0], 'ai')}
          >
            <span>Analyze {unanalyzed[0].company}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      <div className="overview-grid">
        <div className="card">
          <div className="panel-header">
            <h2>Pipeline Breakdown</h2>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('tracker')}>
              Open Board
            </button>
          </div>
          <div className="panel-body">
            {STATUS_META.map((stage) => {
              const count = stats?.byStatus?.[stage.id] || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={stage.id} className="funnel-row">
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{stage.label}</span>
                  <div className="funnel-bar-track">
                    <div
                      className="funnel-bar-fill"
                      style={{ width: `${pct}%`, background: stage.color }}
                    />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, textAlign: 'right' }}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="panel-header">
            <h2>Recent Applications</h2>
            <button type="button" className="btn btn-sm btn-primary" onClick={onOpenNew}>
              + New Job
            </button>
          </div>
          <div className="panel-body">
            {recentApps.length === 0 ? (
              <div style={{ color: 'var(--text-soft)', fontSize: 13 }}>
                No applications tracked yet. Add your first target job to get started!
              </div>
            ) : (
              recentApps.map((app) => (
                <div
                  key={app.id}
                  className="recent-item"
                  onClick={() => onSelectApp(app, 'details')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                    <div
                      className="company-avatar"
                      style={{ background: companyGradient(app.company) }}
                    >
                      {companyInitials(app.company)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="recent-company" style={{ fontWeight: 700, fontSize: 13 }}>
                        {app.company}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text-soft)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {app.role}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    {typeof app.aiAnalysis?.matchScore === 'number' && (
                      <span className={`score-pill ${scoreTierClass(app.aiAnalysis.matchScore)}`}>
                        {app.aiAnalysis.matchScore}%
                      </span>
                    )}
                    <span className={`pill pill-${app.status}`}>{app.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="panel-header">
          <div>
            <h2>Skill Intelligence Across Tracked Jobs</h2>
            <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
              Aggregated from your AI-analyzed job descriptions
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('profile')}>
            Update Skills
          </button>
        </div>
        <div className="panel-body">
          {topMatched.length === 0 && topMissing.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-soft)' }}>
              Run AI Match Analysis on 1 or more applications to see your strongest skills and most-requested skill gaps here.
            </div>
          ) : (
            <div className="form-grid">
              <div>
                <div className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={14} color="var(--success)" />
                  <span>Top Matched Skills</span>
                </div>
                <div className="chip-list">
                  {topMatched.length > 0 ? (
                    topMatched.map((item) => (
                      <span key={item.skill} className="chip chip-match">
                        {item.skill} ({item.count})
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--text-soft)' }}>None yet</span>
                  )}
                </div>
              </div>

              <div>
                <div className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={14} color="var(--warning)" />
                  <span>Most Requested Skill Gaps</span>
                </div>
                <div className="chip-list">
                  {topMissing.length > 0 ? (
                    topMissing.map((item) => (
                      <span key={item.skill} className="chip chip-missing">
                        + {item.skill} ({item.count})
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--success)' }}>No recurring skill gaps!</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
