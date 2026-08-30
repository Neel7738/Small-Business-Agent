import React from 'react';
import { LayoutDashboard, Inbox, TrendingUp, Settings, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  unansweredCount,
  criticalCount,
  businessInfo,
  onOpenSimulator
}) {
  const workspaceItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'reviews', label: 'Review Inbox', icon: Inbox, badge: unansweredCount },
    { id: 'insights', label: 'Recurring Insights', icon: TrendingUp }
  ];

  const configItems = [
    { id: 'settings', label: 'Settings & OAuth', icon: Settings }
  ];

  const currentMode = businessInfo?.automation_mode || 'manual';

  return (
    <aside className="sidebar">
      {/* Brand Logo Header */}
      <div className="sidebar-header">
        <div className="brand-logo-icon">⭐</div>
        <div>
          <h1 className="brand-title">ReviewPilot AI</h1>
          <span className="brand-subtitle-badge">Small Business Agent</span>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav style={{ flex: 1, overflowY: 'auto' }}>
        <div className="nav-section-label">Workspace</div>
        <div className="nav-menu">
          {workspaceItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
              </button>
            );
          })}
        </div>

        <div className="nav-section-label" style={{ marginTop: '16px' }}>Configuration</div>
        <div className="nav-menu">
          {configItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Critical Safety Flag Notification */}
      {criticalCount > 0 && (
        <div
          style={{
            padding: '12px',
            background: 'rgba(244, 63, 94, 0.12)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '14px',
            cursor: 'pointer'
          }}
          onClick={() => setActiveTab('reviews')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#F87171', fontSize: '12px', fontWeight: '700' }}>
            <AlertTriangle size={16} />
            <span>{criticalCount} Critical Safety Flag{criticalCount > 1 ? 's' : ''}</span>
          </div>
          <div style={{ fontSize: '11px', color: '#FECDD3', marginTop: '2px' }}>
            Action required in Review Inbox
          </div>
        </div>
      )}

      {/* Test Simulator Button */}
      <button
        className="btn btn-primary"
        style={{ width: '100%', marginBottom: '16px' }}
        onClick={onOpenSimulator}
      >
        <Sparkles size={16} />
        <span>Test Review Simulator</span>
      </button>

      {/* Business Profile Card Footer */}
      <div className="sidebar-footer">
        <div className="business-profile-card">
          <div className="business-avatar">
            {(businessInfo?.business_name || 'LB').charAt(0)}
          </div>
          <div className="business-info-meta">
            <div className="business-name">{businessInfo?.business_name || 'La Bella Italia Restaurant'}</div>
            <div className="business-category">{businessInfo?.industry || 'Hospitality & Restaurant'}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
              <span className={`mode-tag ${currentMode}`}>
                {currentMode === 'manual' ? 'MANUAL MODE' : (currentMode === 'smart_auto' ? 'SMART AUTO' : 'STRICT SAFETY')}
              </span>
              <span style={{ fontSize: '10px', color: '#34D399', display: 'flex', alignItems: 'center', gap: '2px' }}>
                <CheckCircle2 size={10} /> Connected
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
