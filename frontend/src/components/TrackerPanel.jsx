import {
  ArrowRight,
  CalendarClock,
  Download,
  GripVertical,
  Kanban,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Table2,
} from 'lucide-react';
import { useState } from 'react';
import {
  PRIORITIES,
  STATUS_META,
  companyGradient,
  companyInitials,
  scoreTierClass,
} from '../constants';

const NEXT_STATUS = {
  wishlist: 'applied',
  applied: 'interview',
  interview: 'offer',
};

function escapeCsv(val) {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function TrackerPanel({
  applications,
  viewMode,
  onChangeViewMode,
  filters,
  onChangeFilters,
  onSelectApp,
  onQuickStatus,
  onOpenNew,
  onToast,
}) {
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  function handleDragStart(e, appId) {
    setDraggingId(appId);
    e.dataTransfer.setData('text/plain', appId);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDrop(e, targetStatus) {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
    setDragOverCol(null);
    setDraggingId(null);
    if (!droppedId) return;
    const app = applications.find((item) => item.id === droppedId);
    if (app && app.status !== targetStatus) {
      onQuickStatus(app.id, targetStatus);
    }
  }

  function handleExportCsv() {
    const headers = [
      'Company',
      'Role',
      'Status',
      'Priority',
      'Work Mode',
      'Location',
      'Salary',
      'Applied Date',
      'Interview Date',
      'Follow Up Date',
      'AI Match %',
      'Job URL',
    ];
    const rows = applications.map((a) => [
      a.company,
      a.role,
      a.status,
      a.priority,
      a.workMode,
      a.location,
      a.salaryRange,
      a.appliedDate,
      a.interviewDate,
      a.followUpDate,
      a.aiAnalysis?.matchScore ?? '',
      a.jobUrl,
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `career-ai-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onToast('Exported applications to CSV');
  }

  return (
    <div className="fade-in">
      <div className="toolbar">
        <div className="toolbar-filters">
          <div className="search-wrap">
            <Search size={15} />
            <input
              type="text"
              className="input"
              placeholder="Search company, role, location..."
              value={filters.search}
              onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
            />
          </div>

          <select
            className="select"
            style={{ width: 150 }}
            value={filters.status}
            onChange={(e) => onChangeFilters({ ...filters, status: e.target.value })}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            {STATUS_META.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 145 }}
            value={filters.priority}
            onChange={(e) => onChangeFilters({ ...filters, priority: e.target.value })}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} Priority
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleExportCsv}
            disabled={applications.length === 0}
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <div className="view-toggle">
            <button
              type="button"
              className={viewMode === 'board' ? 'active' : ''}
              onClick={() => onChangeViewMode('board')}
            >
              <Kanban size={14} />
              <span>Board</span>
            </button>
            <button
              type="button"
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => onChangeViewMode('table')}
            >
              <Table2 size={14} />
              <span>Table</span>
            </button>
          </div>

          <button type="button" className="btn btn-primary" onClick={onOpenNew}>
            <Plus size={15} />
            <span>Add Job</span>
          </button>
        </div>
      </div>

      {viewMode === 'board' ? (
        <div className="kanban-grid">
          {STATUS_META.map((col) => {
            const colApps = applications.filter((a) => a.status === col.id);
            const isOver = dragOverCol === col.id;
            return (
              <div
                key={col.id}
                className={`kanban-col ${isOver ? 'drag-over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverCol !== col.id) setDragOverCol(col.id);
                }}
                onDragLeave={() => {
                  if (dragOverCol === col.id) setDragOverCol(null);
                }}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                <div className="kanban-col-head">
                  <div className="kanban-col-title">
                    <span className="dot" style={{ background: col.color }} />
                    <span>{col.label}</span>
                  </div>
                  <span className="kanban-count">{colApps.length}</span>
                </div>

                {colApps.length === 0 ? (
                  <div
                    style={{
                      border: '1px dashed var(--border-strong)',
                      borderRadius: 11,
                      padding: 18,
                      textAlign: 'center',
                      fontSize: 12,
                      color: 'var(--text-soft)',
                    }}
                  >
                    Drag a card here
                  </div>
                ) : (
                  colApps.map((app) => {
                    const nextStage = NEXT_STATUS[app.status];
                    return (
                      <div
                        key={app.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, app.id)}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverCol(null);
                        }}
                        className={`app-card ${draggingId === app.id ? 'dragging' : ''}`}
                        onClick={() => onSelectApp(app, 'details')}
                      >
                        <div className="app-card-top">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                            <div
                              className="company-avatar"
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: 8,
                                fontSize: 11,
                                background: companyGradient(app.company),
                              }}
                            >
                              {companyInitials(app.company)}
                            </div>
                            <span className="app-company">{app.company}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span className={`pill pill-${app.priority}`}>{app.priority}</span>
                            <GripVertical size={13} color="var(--text-soft)" />
                          </div>
                        </div>

                        <div className="app-role">{app.role}</div>
                        <div className="app-meta">
                          {app.location && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              <MapPin size={11} />
                              {app.location}
                            </span>
                          )}
                          <span>• {app.workMode}</span>
                          {app.salaryRange && <span>• {app.salaryRange}</span>}
                        </div>

                        {(app.interviewDate || app.followUpDate) && (
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: 11,
                              color: app.interviewDate ? 'var(--violet)' : 'var(--warning)',
                              fontWeight: 600,
                            }}
                          >
                            <CalendarClock size={12} />
                            <span>
                              {app.interviewDate
                                ? `Interview: ${app.interviewDate}`
                                : `Follow-up: ${app.followUpDate}`}
                            </span>
                          </div>
                        )}

                        <div className="app-card-foot">
                          {typeof app.aiAnalysis?.matchScore === 'number' ? (
                            <span className={`score-pill ${scoreTierClass(app.aiAnalysis.matchScore)}`}>
                              <Sparkles size={11} />
                              {app.aiAnalysis.matchScore}% Match
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{ padding: '3px 8px', fontSize: 11 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectApp(app, 'ai');
                              }}
                            >
                              <Sparkles size={11} /> AI Score
                            </button>
                          )}

                          {nextStage && (
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{ padding: '3px 8px', fontSize: 11 }}
                              title={`Move to ${nextStage}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuickStatus(app.id, nextStage);
                              }}
                            >
                              <span style={{ textTransform: 'capitalize' }}>{nextStage}</span>
                              <ArrowRight size={11} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company &amp; Role</th>
                <th>Status</th>
                <th>Work Mode</th>
                <th>Priority</th>
                <th>AI Match</th>
                <th>Interview / Follow-Up</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-soft)', padding: 28 }}>
                    No matching applications found.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr
                    key={app.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSelectApp(app, 'details')}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          className="company-avatar"
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 8,
                            fontSize: 11,
                            background: companyGradient(app.company),
                          }}
                        >
                          {companyInitials(app.company)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700 }}>{app.company}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>{app.role}</div>
                        </div>
                      </div>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <select
                        className="select"
                        style={{ width: 125, padding: '5px 8px', fontSize: 12 }}
                        value={app.status}
                        onChange={(e) => onQuickStatus(app.id, e.target.value)}
                      >
                        {STATUS_META.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>
                      {app.workMode} {app.location ? `(${app.location})` : ''}
                    </td>
                    <td>
                      <span className={`pill pill-${app.priority}`}>{app.priority}</span>
                    </td>
                    <td>
                      {typeof app.aiAnalysis?.matchScore === 'number' ? (
                        <span className={`score-pill ${scoreTierClass(app.aiAnalysis.matchScore)}`}>
                          {app.aiAnalysis.matchScore}%
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-soft)', fontSize: 12 }}>Not run</span>
                      )}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                      {app.interviewDate
                        ? `Interview: ${app.interviewDate}`
                        : app.followUpDate
                          ? `Follow-up: ${app.followUpDate}`
                          : app.appliedDate || '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectApp(app, 'ai');
                        }}
                      >
                        Open Copilot
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
