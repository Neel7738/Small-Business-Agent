import React from 'react';
import { LayoutDashboard, Inbox, TrendingUp, Settings, Sparkles, AlertTriangle } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, unansweredCount, criticalCount, businessInfo, onOpenSimulator }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'reviews', label: 'Review Inbox', icon: Inbox, badge: unansweredCount },
    { id: 'insights', label: 'Recurring Insights', icon: TrendingUp },
    { id: 'settings', label: 'Settings & OAuth', icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="brand-logo">
        <div className="logo-icon">⭐</div>
        <div className="brand-text">
          <h1>ReviewPilot AI</h1>
          <p>Small Business Agent</p>
        </div>
      </div>

      <nav className="nav-menu">
        {menuItems.map((item) => {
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
              {item.badge > 0 && <span className="badge-count">{item.badge}</span>}
            </button>
          );
        })}
      </nav>

      {criticalCount > 0 && (
        <div style={{ padding: '12px', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '8px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f43f5e', fontSize: '12px', fontWeight: '700' }}>
            <AlertTriangle size={16} />
            <span>{criticalCount} Critical Safety Flag{criticalCount > 1 ? 's' : ''}</span>
          </div>
        </div>
      )}

      <button className="btn btn-primary" style={{ width: '100%', marginBottom: '16px', justifyContent: 'center' }} onClick={onOpenSimulator}>
        <Sparkles size={16} />
        <span>Test Review Simulator</span>
      </button>

      <div className="sidebar-footer">
        <div className="business-card">
          <h4>{businessInfo?.business_name || 'La Bella Italia'}</h4>
          <p>{businessInfo?.industry || 'Italian Restaurant'}</p>
          <div style={{ marginTop: '6px', fontSize: '10px', color: '#a5b4fc', textTransform: 'uppercase', fontWeight: '700' }}>
            Mode: {businessInfo?.automation_mode || 'manual'}
          </div>
        </div>
      </div>
    </aside>
  );
}
