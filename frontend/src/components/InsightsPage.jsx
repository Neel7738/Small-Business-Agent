import React from 'react';
import { TrendingUp, AlertTriangle, Lightbulb, CheckCircle } from 'lucide-react';

export default function InsightsPage({ insights }) {
  const topIssues = insights?.top_issues || [];
  const summaryInsights = insights?.insights || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Recurring Problem Detection & AI Insights</h2>
          <p>Agent 5 semantic grouping, complaint frequency trends, and operational recommendations</p>
        </div>
      </div>

      {/* Summary Highlight Banner */}
      <div className="glass-panel" style={{ marginBottom: '24px', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <TrendingUp size={20} style={{ color: '#a5b4fc' }} />
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#a5b4fc' }}>Executive Insights Summary</h3>
        </div>
        {summaryInsights.length === 0 ? (
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No major recurring complaints detected in current reviews.</p>
        ) : (
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {summaryInsights.map((text, idx) => (
              <li key={idx} style={{ fontSize: '14px', color: '#e2e8f0' }}>{text}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Recurring Issues Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {topIssues.length === 0 ? (
          <div className="glass-panel" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
            <CheckCircle size={40} style={{ color: '#10b981', marginBottom: '8px' }} />
            <p>No operational issues detected across review dataset!</p>
          </div>
        ) : (
          topIssues.map((issue, idx) => (
            <div key={idx} className="glass-panel" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '700' }}>{issue.issue_name}</h4>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Frequency Count</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <span style={{ fontSize: '20px', fontWeight: '800', color: '#a855f7' }}>{issue.frequency}</span>
                  <span className={`badge badge-${issue.severity}`}>
                    SEVERITY: {issue.severity.toUpperCase()}
                  </span>
                </div>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.25)', padding: '12px', borderRadius: '8px', marginBottom: '14px' }}>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  <strong>Trend Analysis:</strong> {issue.trend_summary}
                </p>
              </div>

              {/* AI Recommendation Box */}
              <div style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: '8px', padding: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '700', color: '#fbbf24', marginBottom: '6px' }}>
                  <Lightbulb size={14} />
                  <span>AI Operational Recommendation</span>
                </div>
                <p style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: '1.5' }}>
                  {issue.recommendation}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
