import React from 'react';
import { Star, MessageSquare, AlertCircle, CheckCircle2, ShieldAlert, ArrowRight } from 'lucide-react';

export default function DashboardOverview({ overview, reviews, onNavigateToReviews }) {
  const pendingReviews = reviews.filter(r => r.status === 'pending_review' || r.status === 'flagged_critical');

  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} style={{ color: i < rating ? '#f59e0b' : '#374151' }}>★</span>
    ));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Real-time Google Business Profile sentiment monitoring & AI response queue</p>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="metrics-grid">
        <div className="glass-panel metric-card">
          <div className="metric-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
            <Star size={24} />
          </div>
          <div className="metric-info">
            <h3>{overview?.average_rating || '0.0'} / 5.0</h3>
            <p>Average Star Rating</p>
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
            <MessageSquare size={24} />
          </div>
          <div className="metric-info">
            <h3>{overview?.total_reviews || 0}</h3>
            <p>Total Reviews Managed</p>
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
            <AlertCircle size={24} />
          </div>
          <div className="metric-info">
            <h3>{overview?.unanswered_count || 0}</h3>
            <p>Unanswered Queue</p>
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-icon" style={{ background: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e' }}>
            <ShieldAlert size={24} />
          </div>
          <div className="metric-info">
            <h3>{overview?.critical_count || 0}</h3>
            <p>Critical Risk Flags</p>
          </div>
        </div>
      </div>

      {/* Sentiment & Queue Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Sentiment Distribution */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Sentiment Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: '#10b981', fontWeight: '600' }}>Positive Reviews</span>
                <span>{overview?.sentiment_distribution?.positive || 0}</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '6px', height: '10px', overflow: 'hidden' }}>
                <div
                  style={{
                    background: '#10b981',
                    height: '100%',
                    width: `${overview?.total_reviews ? (overview.sentiment_distribution.positive / overview.total_reviews) * 100 : 0}%`,
                    transition: 'width 0.5s ease'
                  }}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: '#f59e0b', fontWeight: '600' }}>Neutral Reviews</span>
                <span>{overview?.sentiment_distribution?.neutral || 0}</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '6px', height: '10px', overflow: 'hidden' }}>
                <div
                  style={{
                    background: '#f59e0b',
                    height: '100%',
                    width: `${overview?.total_reviews ? (overview.sentiment_distribution.neutral / overview.total_reviews) * 100 : 0}%`,
                    transition: 'width 0.5s ease'
                  }}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: '#f43f5e', fontWeight: '600' }}>Negative Reviews</span>
                <span>{overview?.sentiment_distribution?.negative || 0}</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '6px', height: '10px', overflow: 'hidden' }}>
                <div
                  style={{
                    background: '#f43f5e',
                    height: '100%',
                    width: `${overview?.total_reviews ? (overview.sentiment_distribution.negative / overview.total_reviews) * 100 : 0}%`,
                    transition: 'width 0.5s ease'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Urgent Action Queue Preview */}
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Pending Approval Queue</h3>
            <button className="btn btn-secondary btn-sm" onClick={onNavigateToReviews}>
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {pendingReviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
              <CheckCircle2 size={36} style={{ color: '#10b981', marginBottom: '8px' }} />
              <p>Inbox clean! All reviews have been addressed.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {pendingReviews.slice(0, 3).map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    background: 'rgba(0,0,0,0.25)',
                    padding: '12px',
                    borderRadius: '8px',
                    border: rev.urgency === 'critical' ? '1px solid #f43f5e' : '1px solid var(--panel-border)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '700', fontSize: '13px' }}>{rev.reviewer_name}</span>
                    <div>{renderStars(rev.rating)}</div>
                  </div>
                  <p style={{ fontSize: '12px', color: '#cbd5e1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    "{rev.review_text}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
