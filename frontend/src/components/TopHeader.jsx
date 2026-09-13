import React, { useState } from 'react';
import { RefreshCw, Bell, Sparkles, User, ShieldCheck, Cpu, CheckCircle2, AlertTriangle, Activity, Sun, Moon } from 'lucide-react';

export default function TopHeader({ activeTab, onRefresh, criticalCount, unansweredCount, llmStatus, onCheckLlmStatus, theme, onToggleTheme }) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLlmModal, setShowLlmModal] = useState(false);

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
    if (onCheckLlmStatus) {
      await onCheckLlmStatus();
    }
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const isLlmOnline = llmStatus?.status === 'online';

  return (
    <header className="top-header">
      <div className="header-title-box">
        <h2>
          <span>{meta.title}</span>
        </h2>
        <p>{meta.subtitle}</p>
      </div>

      <div className="header-right-actions">
        {/* Dynamic LLM Status Indicator Pill */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowLlmModal(!showLlmModal)}
            className="status-indicator"
            style={{
              background: isLlmOnline ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.15)',
              border: isLlmOnline ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '20px'
            }}
            title="Click to check Local LLM (Ollama) Health"
          >
            <div
              className="status-dot"
              style={{
                background: isLlmOnline ? '#10B981' : '#F59E0B',
                boxShadow: isLlmOnline ? '0 0 8px #10B981' : '0 0 8px #F59E0B'
              }}
            />
            <Cpu size={14} style={{ color: isLlmOnline ? '#10B981' : '#F59E0B' }} />
            <span style={{ color: isLlmOnline ? (theme === 'light' ? '#059669' : '#34D399') : '#F59E0B', fontWeight: '600', fontSize: '12px' }}>
              {isLlmOnline
                ? `Local LLM: Online (${llmStatus?.configured_model || 'Ollama'})`
                : 'Local LLM: Offline (Fallback)'}
            </span>
          </button>

          {/* LLM Status Detail Popover */}
          {showLlmModal && (
            <div
              className="glass-panel"
              style={{
                position: 'absolute',
                top: '46px',
                right: 0,
                width: '340px',
                padding: '16px',
                zIndex: 110,
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Cpu size={18} style={{ color: 'var(--accent-violet)' }} />
                  <strong style={{ fontSize: '14px', color: 'var(--text-main)' }}>Local LLM Health Check</strong>
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    background: isLlmOnline ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                    color: isLlmOnline ? '#10B981' : '#F59E0B'
                  }}
                >
                  {isLlmOnline ? 'OLLAMA ACTIVE' : 'FALLBACK ACTIVE'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Status:</span>
                  <span style={{ fontWeight: '600', color: isLlmOnline ? '#10B981' : '#F87171' }}>
                    {isLlmOnline ? '🟢 Connected & Operational' : '🔴 Unreachable'}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Ollama URL:</span>
                  <code style={{ background: 'var(--input-bg)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-main)' }}>
                    {llmStatus?.url || 'http://localhost:11434'}
                  </code>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Target Model:</span>
                  <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{llmStatus?.configured_model || 'llama3.2:1b'}</span>
                </div>

                {isLlmOnline && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Ping Latency:</span>
                    <span style={{ color: '#10B981', fontWeight: '600' }}>{llmStatus?.latency_ms} ms</span>
                  </div>
                )}

                <div style={{ background: isLlmOnline ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', padding: '10px', borderRadius: '8px', marginTop: '4px' }}>
                  <p style={{ margin: 0, color: 'var(--text-main)', lineHeight: '1.4' }}>
                    {llmStatus?.message || 'Checking local LLM connection status...'}
                  </p>
                </div>

                {!isLlmOnline && (
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--input-bg)', padding: '8px', borderRadius: '6px' }}>
                    <strong>To start local LLM:</strong>
                    <br />
                    Open terminal and run: <code style={{ color: '#38BDF8' }}>ollama run llama3.2:1b</code>
                  </div>
                )}

                <button
                  className="btn btn-secondary"
                  style={{ width: '100%', marginTop: '6px', justifyContent: 'center', fontSize: '12px' }}
                  onClick={async () => {
                    if (onCheckLlmStatus) await onCheckLlmStatus();
                  }}
                >
                  <RefreshCw size={12} /> Test LLM Connection Now
                </button>
              </div>
            </div>
          )}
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
                border: '1px solid var(--glass-border)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <strong style={{ fontSize: '13px', color: 'var(--text-main)' }}>Notifications</strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>System Live</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                {criticalCount > 0 && (
                  <div style={{ padding: '8px 10px', background: 'rgba(244, 63, 94, 0.15)', borderRadius: '6px', color: '#F87171' }}>
                    ⚠️ {criticalCount} Critical Safety Flag requires manual approval!
                  </div>
                )}
                {unansweredCount > 0 && (
                  <div style={{ padding: '8px 10px', background: 'rgba(245, 158, 11, 0.15)', borderRadius: '6px', color: '#F59E0B' }}>
                    💬 {unansweredCount} review drafts waiting in your approval queue.
                  </div>
                )}
                <div style={{ padding: '8px 10px', background: 'rgba(16, 185, 129, 0.12)', borderRadius: '6px', color: '#10B981' }}>
                  🟢 Google OAuth connection synced successfully.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* TOP HEADER THEME SELECTOR TOGGLE */}
        <div className="theme-toggle-wrapper">
          <button
            onClick={onToggleTheme}
            className="theme-toggle-pill-btn"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Light/Dark Theme"
          >
            <div className={`theme-pill-track ${theme}`}>
              <div className="theme-pill-thumb">
                {theme === 'dark' ? (
                  <Moon size={13} className="theme-pill-icon moon-icon" />
                ) : (
                  <Sun size={13} className="theme-pill-icon sun-icon" />
                )}
              </div>
              <span className="theme-label-text">
                {theme === 'dark' ? 'DARK MODE' : 'LIGHT MODE'}
              </span>
            </div>
          </button>
        </div>

        {/* User Profile Pill */}
        <div className="user-profile-btn">
          <div className="user-avatar-circle">NI</div>
          <span style={{ fontSize: '13px', fontWeight: '600', paddingRight: '4px', color: 'var(--text-main)' }}>Owner</span>
        </div>
      </div>
    </header>
  );
}
