import {
  Briefcase,
  Cpu,
  FileText,
  Kanban,
  LayoutDashboard,
  Plus,
  Sparkles,
} from 'lucide-react';

export function Sidebar({ activeTab, onSelectTab, totalApps, engineStatus, profile, onOpenNew }) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tracker', label: 'Job Tracker', icon: Kanban, badge: totalApps },
    { id: 'lab', label: 'AI Career Lab', icon: Sparkles },
    { id: 'profile', label: 'My Resume', icon: FileText },
  ];

  return (
    <aside className="sidebar">
      <div>
        <div className="brand">
          <div className="brand-icon">
            <Briefcase size={20} />
          </div>
          <div>
            <div className="brand-title">Career AI</div>
            <div className="brand-sub">Smart Job Copilot</div>
          </div>
        </div>

        <div className="nav-section-label">Workspace</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => onSelectTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <button type="button" className="sidebar-cta" onClick={onOpenNew}>
          <Plus size={16} />
          <span>Add Application</span>
        </button>
      </div>

      <div className="sidebar-footer">
        {profile?.fullName && (
          <div
            className="engine-card"
            style={{ cursor: 'pointer' }}
            onClick={() => onSelectTab('profile')}
            title="Edit Master Resume & Profile"
          >
            <div style={{ fontWeight: 700, color: '#fff', fontSize: 12.5 }}>{profile.fullName}</div>
            <div
              style={{
                fontSize: 11,
                color: '#94a3b8',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {profile.targetRole || profile.headline || 'Edit Profile'}
            </div>
          </div>
        )}

        <div className="engine-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 700,
              color: '#fff',
              fontSize: 12,
            }}
          >
            <Cpu size={13} color="#60a5fa" />
            <span>Engine Status</span>
          </div>
          <div className="engine-row">
            <span>AI</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
              <span className={`dot ${engineStatus?.ai?.configuredExternal ? 'green' : 'blue'}`} />
              {engineStatus?.ai?.provider || 'Local Career AI'}
            </span>
          </div>
          {engineStatus?.ai?.model && (
            <div
              style={{
                fontSize: 10.5,
                color: '#94a3b8',
                marginTop: 2,
                textAlign: 'right',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {engineStatus.ai.model}
            </div>
          )}
          <div className="engine-row">
            <span>Storage</span>
            <span style={{ fontWeight: 700, textTransform: 'uppercase', color: '#e2e8f0' }}>
              {engineStatus?.storageMode || 'json'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
