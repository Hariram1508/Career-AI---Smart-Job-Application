import { Moon, Plus, Sun } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from './api';
import { AiLabPanel } from './components/AiLabPanel';
import { ApplicationDrawer } from './components/ApplicationDrawer';
import { ApplicationModal } from './components/ApplicationModal';
import { AuthScreen } from './components/AuthScreen';
import { OverviewPanel } from './components/OverviewPanel';
import { ResumePrintModal } from './components/ResumePrintModal';
import { ResumeProfilePanel } from './components/ResumeProfilePanel';
import { Sidebar } from './components/Sidebar';
import { TrackerPanel } from './components/TrackerPanel';

const TAB_TITLES = {
  overview: {
    title: 'Career Overview',
    subtitle: 'Your job search pipeline, weekly goals, reminders, and skill intelligence.',
  },
  tracker: {
    title: 'Job Application Tracker',
    subtitle: 'Drag cards across stages, export CSV, or launch AI copilot tools per role.',
  },
  lab: {
    title: 'AI Career Lab',
    subtitle: 'Test any job description against your resume for ATS match, outreach, and prep.',
  },
  profile: {
    title: 'My Resume & Profile',
    subtitle: 'Upload PDF/DOCX resumes and keep your master profile ATS-ready.',
  },
};

export function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('career_ai_theme') || 'light');
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(() => !getStoredToken());
  const [activeTab, setActiveTab] = useState('overview');
  const [viewMode, setViewMode] = useState('board');
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [profile, setProfile] = useState(null);
  const [engineStatus, setEngineStatus] = useState(null);
  const [filters, setFilters] = useState({ search: '', status: 'all', priority: 'all' });
  const [selectedAppState, setSelectedAppState] = useState(null);
  const [printApp, setPrintApp] = useState(undefined);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('career_ai_theme', theme);
  }, [theme]);

  const showToast = useCallback((message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3400);
  }, []);

  const handleLogout = useCallback(() => {
    setStoredToken('');
    setUser(null);
    setApplications([]);
    setStats(null);
    setProfile(null);
    setSelectedAppState(null);
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    let active = true;
    api
      .getMe()
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        if (active) {
          setStoredToken('');
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshData = useCallback(
    async (activeFilters = filters) => {
      if (!user) return;
      try {
        const [appsRes, statsRes, healthRes, profileRes] = await Promise.all([
          api.listApplications(activeFilters),
          api.getStats(),
          api.getHealth(),
          api.getProfile(),
        ]);
        setApplications(appsRes.applications || []);
        setStats(statsRes);
        setEngineStatus(healthRes);
        setProfile(profileRes.profile);
      } catch (err) {
        if (err.status === 401) {
          handleLogout();
        } else {
          showToast(err.message || 'Failed to load Career AI data', true);
        }
      } finally {
        setLoading(false);
      }
    },
    [filters, user, handleLogout, showToast]
  );

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      api.listApplications(filters),
      api.getStats(),
      api.getHealth(),
      api.getProfile(),
    ])
      .then(([appsRes, statsRes, healthRes, profileRes]) => {
        if (!active) return;
        setApplications(appsRes.applications || []);
        setStats(statsRes);
        setEngineStatus(healthRes);
        setProfile(profileRes.profile);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          handleLogout();
        } else {
          showToast(err.message || 'Failed to load Career AI data', true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, user, handleLogout, showToast]);

  function handleAuthenticated({ token, user: authedUser }) {
    setStoredToken(token);
    setLoading(true);
    setUser(authedUser);
    setAuthReady(true);
    showToast(`Welcome, ${authedUser.name}!`);
  }

  function openApplicationDrawer(app, drawerTab = 'details') {
    setSelectedAppState({ id: app.id, tab: drawerTab });
  }

  const selectedApplication = selectedAppState
    ? applications.find((a) => a.id === selectedAppState.id) || null
    : null;

  async function handleCreateApplication(payload, options = {}) {
    const { application } = await api.createApplication(payload);
    let finalApp = application;

    if (options.autoAnalyze && payload.jobDescription?.trim()) {
      try {
        const analyzed = await api.analyzeApplication(application.id);
        finalApp = analyzed.application;
      } catch {
        // Keep created app even if resume isn't filled yet
      }
    }

    await refreshData(filters);
    showToast(`Added ${finalApp.company} — ${finalApp.role}`);
    return finalApp;
  }

  async function handleUpdateApplication(id, patch) {
    try {
      await api.updateApplication(id, patch);
      await refreshData(filters);
      showToast('Application updated');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleDeleteApplication(id) {
    try {
      await api.deleteApplication(id);
      setSelectedAppState(null);
      await refreshData(filters);
      showToast('Application deleted');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleAnalyzeApplication(id, body = {}) {
    try {
      await api.analyzeApplication(id, body);
      await refreshData(filters);
      showToast('AI match analysis complete');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleGenerateOutreach(id, body = {}) {
    try {
      await api.generateApplicationOutreach(id, body);
      await refreshData(filters);
      showToast('Cover letter & LinkedIn DM generated');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleGeneratePrep(id) {
    try {
      await api.generateApplicationPrep(id);
      await refreshData(filters);
      showToast('Interview prep ready');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleSaveProfile(payload) {
    try {
      const res = await api.updateProfile(payload);
      setProfile(res.profile);
      await refreshData(filters);
      showToast('Master Resume & Profile saved');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  if (!authReady) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <div className="card" style={{ padding: 28 }}>
          Restoring Career AI session...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen onAuthenticated={handleAuthenticated} />
        {toast && (
          <div className={`toast ${toast.isError ? 'error' : ''}`} role="status">
            {toast.message}
          </div>
        )}
      </>
    );
  }

  const headerInfo = TAB_TITLES[activeTab];

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalApps={stats?.total ?? applications.length}
        engineStatus={engineStatus}
        profile={profile}
        user={user}
        onLogout={handleLogout}
        onOpenNew={() => setIsNewModalOpen(true)}
      />

      <main className="main-area">
        <header className="topbar">
          <div>
            <h1>{headerInfo.title}</h1>
            <p className="topbar-sub">{headerInfo.subtitle}</p>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsNewModalOpen(true)}
            >
              <Plus size={15} />
              <span>Add Job</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          {loading ? (
            <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-soft)' }}>
              Loading Career AI workspace...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewPanel
                  stats={stats}
                  applications={applications}
                  profile={profile}
                  onSelectApp={openApplicationDrawer}
                  onNavigate={setActiveTab}
                  onOpenNew={() => setIsNewModalOpen(true)}
                />
              )}

              {activeTab === 'tracker' && (
                <TrackerPanel
                  applications={applications}
                  viewMode={viewMode}
                  onChangeViewMode={setViewMode}
                  filters={filters}
                  onChangeFilters={setFilters}
                  onSelectApp={openApplicationDrawer}
                  onQuickStatus={(id, status) => handleUpdateApplication(id, { status })}
                  onOpenNew={() => setIsNewModalOpen(true)}
                  onToast={showToast}
                />
              )}

              {activeTab === 'lab' && (
                <AiLabPanel
                  profile={profile}
                  onSaveToTracker={async (payload) => {
                    await handleCreateApplication(payload);
                    setActiveTab('tracker');
                  }}
                  onToast={showToast}
                />
              )}

              {activeTab === 'profile' && (
                <ResumeProfilePanel
                  key={profile ? `${profile.fullName}-${profile.resumeText?.length || 0}` : 'empty'}
                  profile={profile}
                  onSave={handleSaveProfile}
                  onOpenResumePrint={(app) => setPrintApp(app)}
                  onToast={showToast}
                />
              )}
            </>
          )}
        </div>
      </main>

      {isNewModalOpen && (
        <ApplicationModal
          onClose={() => setIsNewModalOpen(false)}
          onCreate={handleCreateApplication}
          onToast={showToast}
        />
      )}

      {selectedApplication && (
        <ApplicationDrawer
          key={`${selectedApplication.id}-${selectedAppState.tab}`}
          application={selectedApplication}
          initialTab={selectedAppState.tab}
          onClose={() => setSelectedAppState(null)}
          onUpdate={handleUpdateApplication}
          onDelete={handleDeleteApplication}
          onAnalyze={handleAnalyzeApplication}
          onGenerateOutreach={handleGenerateOutreach}
          onGeneratePrep={handleGeneratePrep}
          onOpenResumePrint={(app) => setPrintApp(app)}
          onToast={showToast}
        />
      )}

      {printApp !== undefined && (
        <ResumePrintModal
          profile={profile}
          application={printApp}
          onClose={() => setPrintApp(undefined)}
        />
      )}

      {toast && (
        <div className={`toast ${toast.isError ? 'error' : ''}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
