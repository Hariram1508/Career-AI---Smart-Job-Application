import {
  ArrowRight,
  Award,
  Briefcase,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { STATUS_META, scoreTierClass } from '../constants';

export function OverviewPanel({
  stats,
  applications,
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

  return (
    <div>
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Total Applications</span>
            <span className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <Briefcase size={17} />
            </span>
          </div>
          <div className="kpi-value">{total}</div>
          <div className="kpi-foot">
            {stats?.byStatus?.wishlist || 0} in wishlist, {stats?.byStatus?.applied || 0} applied
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Active Interviews</span>
            <span className="kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
              <Target size={17} />
            </span>
          </div>
          <div className="kpi-value">{interviews}</div>
          <div className="kpi-foot">{offers} offer(s) received</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Response Rate</span>
            <span className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
              <TrendingUp size={17} />
            </span>
          </div>
          <div className="kpi-value">{responseRate}%</div>
          <div className="kpi-foot">Interviews + offers vs submitted</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Avg AI Match</span>
            <span className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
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
            background: 'linear-gradient(90deg, #eff6ff, #f8fafc)',
            borderColor: '#bfdbfe',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={18} color="#2563eb" />
            <div>
              <strong style={{ fontSize: 13 }}>
                {unanalyzed.length} job(s) haven&apos;t been AI-matched against your resume yet
              </strong>
              <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                Click {unanalyzed[0].company} ({unanalyzed[0].role}) to check missing ATS skills &amp; tailor bullets.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onSelectApp(unanalyzed[0], 'ai')}
          >
            <span>Analyze Now</span>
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
                  <div>
                    <div className="recent-company" style={{ fontWeight: 700, fontSize: 13 }}>
                      {app.company}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{app.role}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
    </div>
  );
}
