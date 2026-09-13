import React, { useState } from 'react';
import { TrendingUp, AlertTriangle, Lightbulb, CheckCircle2, ArrowUpRight, Zap, Check, Eye } from 'lucide-react';

export default function InsightsPage({ insights }) {
  const topIssues = insights?.top_issues || [];
  const summaryInsights = insights?.insights || [];
  const [createdActions, setCreatedActions] = useState({});
  const [dismissedIssues, setDismissedIssues] = useState({});

  const handleCreateAction = (idx) => {
    setCreatedActions((prev) => ({ ...prev, [idx]: true }));
  };

  const handleDismiss = (idx) => {
    setDismissedIssues((prev) => ({ ...prev, [idx]: true }));
  };

  const visibleIssues = topIssues.filter((_, idx) => !dismissedIssues[idx]);

  return (
    <div>
      {/* Executive Insights Summary Banner */}
      <div
        className="glass-panel"
        style={{
          marginBottom: '28px',
          background: 'var(--insight-banner-bg)',
          border: '1px solid var(--insight-banner-border)',
          padding: '24px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={20} style={{ color: '#FFFFFF' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--insight-banner-title)' }}>Executive Insights Summary</h3>
              <p style={{ fontSize: '12px', color: 'var(--insight-banner-sub)' }}>Agent 5 semantic issue aggregation & trend analysis</p>
            </div>
          </div>

          {visibleIssues.length > 0 && (
            <div style={{ padding: '6px 14px', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '20px', fontSize: '12px', fontWeight: '700', color: '#F87171' }}>
              Top Priority: {visibleIssues[0]?.issue_name} ({visibleIssues[0]?.frequency} mentions)
            </div>
          )}
        </div>

        {summaryInsights.length === 0 ? (
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No major recurring complaints detected in current reviews dataset.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '4px' }}>
            {summaryInsights.map((text, idx) => (
              <div key={idx} style={{ fontSize: '13.5px', color: 'var(--insight-text-color)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <span style={{ color: 'var(--insight-bullet-color)', fontWeight: '800' }}>•</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recurring Issues Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        {visibleIssues.length === 0 ? (
          <div className="glass-panel" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '50px 20px' }}>
            <CheckCircle2 size={44} style={{ color: '#10B981', marginBottom: '12px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-main)' }}>Zero Recurring Issues Detected</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
              Your business review sentiment is healthy across all operational categories.
            </p>
          </div>
        ) : (
          visibleIssues.map((issue, idx) => (
            <div
              key={idx}
              className="glass-panel"
              style={{
                borderTop: '4px solid var(--accent-violet)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                {/* Header info */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div>
                    <h4 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--text-main)' }}>{issue.issue_name}</h4>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Category Issue Tag
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <span style={{ fontSize: '22px', fontWeight: '800', color: 'var(--accent-violet)' }}>{issue.frequency}</span>
                    <span className={`badge badge-${issue.severity}`}>
                      SEVERITY: {issue.severity.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Trend Summary */}
                <div style={{ background: 'var(--input-bg)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', border: '1px solid var(--glass-border)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ArrowUpRight size={14} style={{ color: '#F59E0B' }} />
                    <span style={{ color: 'var(--text-main)' }}><strong>Trend Analysis:</strong> {issue.trend_summary}</span>
                  </div>
                </div>

                {/* AI Recommendation Box */}
                <div
                  style={{
                    background: 'var(--warning-bg)',
                    border: '1px solid rgba(245, 158, 11, 0.25)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '14px',
                    marginBottom: '18px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '800', color: 'var(--warning)', marginBottom: '6px', textTransform: 'uppercase' }}>
                    <Lightbulb size={16} />
                    <span>💡 AI Operational Recommendation</span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-main)', lineHeight: '1.5' }}>
                    {issue.recommendation}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {createdActions[idx] ? (
                    <span style={{ fontSize: '12px', color: '#10B981', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Check size={14} /> Action Created
                    </span>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => handleCreateAction(idx)}>
                      <Zap size={12} />
                      <span>Create Action</span>
                    </button>
                  )}
                </div>

                <button className="btn btn-secondary btn-sm" onClick={() => handleDismiss(idx)}>
                  <span>Dismiss</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
