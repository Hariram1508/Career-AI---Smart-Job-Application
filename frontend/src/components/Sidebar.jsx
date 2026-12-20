import {
  Briefcase,
  FileText,
  Kanban,
  LayoutDashboard,
  Plus,
  Sparkles,
} from 'lucide-react';

export function Sidebar({ activeTab, onSelectTab, totalApps, engineStatus, onOpenNew }) {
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

      <div className="engine-card">
        <div style={{ fontWeight: 700, color: '#fff', fontSize: 12 }}>System Status</div>
        <div className="engine-row">
          <span>AI Engine</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
            <span className={`dot ${engineStatus?.ai?.configuredExternal ? 'green' : 'blue'}`} />
            {engineStatus?.ai?.provider || 'Local Career AI'}
          </span>
        </div>
        <div className="engine-row">
          <span>Storage</span>
          <span style={{ fontWeight: 600, textTransform: 'uppercase' }}>
            {engineStatus?.storageMode || 'json'}
          </span>
        </div>
      </div>
    </aside>
  );
}
