import React, { useState } from 'react';
import { RefreshCw, Bell, Sparkles, User, ShieldCheck } from 'lucide-react';

export default function TopHeader({ activeTab, onRefresh, criticalCount, unansweredCount }) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const getPageMeta = () => {
    switch (activeTab) {
      case 'dashboard':
        return {
          title: 'Dashboard Overview',
          subtitle: 'Real-time Google Business Profile sentiment monitoring & AI response queue'
        };
      case 'reviews':
        return {
          title: 'Review Management Inbox',
          subtitle: 'Human-in-the-Loop approval queue with AI response generator & safety validation'
        };
      case 'insights':
        return {
          title: 'Recurring Problem Analytics',
          subtitle: 'Agent 5 semantic grouping, complaint frequency trends, and operational recommendations'
        };
      case 'settings':
        return {
          title: 'Settings & OAuth Integration',
          subtitle: 'Configure Google Business Profile connection, AI response tone, and automation guardrails'
        };
      default:
        return {
          title: 'ReviewPilot AI Agent',
          subtitle: 'Autonomous Small Business Customer Intelligence Platform'
        };
    }
  };

  const meta = getPageMeta();

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    if (onRefresh) {
      await onRefresh();
    }
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <header className="top-header">
      <div className="header-title-box">
        <h2>
          <span>{meta.title}</span>
        </h2>
        <p>{meta.subtitle}</p>
      </div>

      <div className="header-right-actions">
        {/* System Status Indicator */}
        <div className="status-indicator">
          <div className="status-dot"></div>
          <span>AI System Operational</span>
        </div>

        {/* Refresh Button */}
        <button
          className="header-icon-btn"
          onClick={handleRefreshClick}
          title="Refresh Data & Sync Reviews"
        >
          <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
        </button>

        {/* Notification Button */}
        <div style={{ position: 'relative' }}>
          <button
            className="header-icon-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            title="System Notifications"
          >
            <Bell size={16} />
            {(criticalCount > 0 || unansweredCount > 0) && (
              <span
                style={{
                  position: 'absolute',
                  top: '6px',
                  right: '6px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: criticalCount > 0 ? '#F43F5E' : '#F59E0B'
                }}
              />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div
              className="glass-panel"
              style={{
                position: 'absolute',
                top: '46px',
                right: 0,
                width: '320px',
                padding: '16px',
                zIndex: 100,
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid rgba(255, 255, 255, 0.12)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <strong style={{ fontSize: '13px' }}>Notifications</strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>System Live</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                {criticalCount > 0 && (
                  <div style={{ padding: '8px 10px', background: 'rgba(244, 63, 94, 0.15)', borderRadius: '6px', color: '#F87171' }}>
                    ⚠️ {criticalCount} Critical Safety Flag requires manual approval!
                  </div>
                )}
                {unansweredCount > 0 && (
                  <div style={{ padding: '8px 10px', background: 'rgba(245, 158, 11, 0.15)', borderRadius: '6px', color: '#FBBF24' }}>
                    💬 {unansweredCount} review drafts waiting in your approval queue.
                  </div>
                )}
                <div style={{ padding: '8px 10px', background: 'rgba(16, 185, 129, 0.12)', borderRadius: '6px', color: '#34D399' }}>
                  🟢 Google OAuth connection synced successfully.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <div className="user-profile-btn">
          <div className="user-avatar-circle">NI</div>
          <span style={{ fontSize: '13px', fontWeight: '600', paddingRight: '4px' }}>Owner</span>
        </div>
      </div>
    </header>
  );
}
