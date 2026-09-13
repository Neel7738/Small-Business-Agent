import React from 'react';
import { Star, MessageSquare, AlertCircle, CheckCircle2, ShieldAlert, ArrowRight, TrendingUp, Sparkles } from 'lucide-react';

export default function DashboardOverview({ overview, reviews, onNavigateToReviews }) {
  const pendingReviews = reviews.filter(r => r.status === 'pending_review' || r.status === 'flagged_critical');

  const totalReviews = overview?.total_reviews || 0;
  const posCount = overview?.sentiment_distribution?.positive || 0;
  const neuCount = overview?.sentiment_distribution?.neutral || 0;
  const negCount = overview?.sentiment_distribution?.negative || 0;

  const posPct = totalReviews ? Math.round((posCount / totalReviews) * 100) : 0;
  const neuPct = totalReviews ? Math.round((neuCount / totalReviews) * 100) : 0;
  const negPct = totalReviews ? Math.round((negCount / totalReviews) * 100) : 0;

  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} style={{ color: i < rating ? '#F59E0B' : '#374151', fontSize: '13px' }}>★</span>
    ));
  };

  return (
    <div>
      {/* 4 Premium KPI Metrics Grid */}
      <div className="metrics-grid">
        {/* KPI 1 */}
        <div className="glass-panel kpi-card">
          <div className="kpi-header">
            <div>
              <div className="kpi-title">Average Star Rating</div>
              <div className="kpi-value">{overview?.average_rating || '0.0'} / 5.0</div>
            </div>
            <div className="kpi-icon-box" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B' }}>
              <Star size={22} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="kpi-trend positive">
              <TrendingUp size={12} /> +0.3 this month
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Target: 4.5+</span>
          </div>
          <svg className="sparkline-svg" viewBox="0 0 100 25" preserveAspectRatio="none">
            <path d="M0,20 Q25,18 50,10 T100,5" fill="none" stroke="#F59E0B" strokeWidth="2" opacity="0.7" />
          </svg>
        </div>

        {/* KPI 2 */}
        <div className="glass-panel kpi-card">
          <div className="kpi-header">
            <div>
              <div className="kpi-title">Total Reviews Managed</div>
              <div className="kpi-value">{totalReviews}</div>
            </div>
            <div className="kpi-icon-box" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6' }}>
              <MessageSquare size={22} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="kpi-trend positive">
              <TrendingUp size={12} /> +12% this month
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Google Maps API</span>
          </div>
          <svg className="sparkline-svg" viewBox="0 0 100 25" preserveAspectRatio="none">
            <path d="M0,22 Q30,15 60,18 T100,6" fill="none" stroke="#3B82F6" strokeWidth="2" opacity="0.7" />
          </svg>
        </div>

        {/* KPI 3 - Unanswered Queue */}
        <div className="glass-panel kpi-card" style={{ borderLeft: '3px solid #F59E0B' }}>
          <div className="kpi-header">
            <div>
              <div className="kpi-title" style={{ color: '#FBBF24' }}>Unanswered Queue</div>
              <div className="kpi-value" style={{ color: '#FBBF24' }}>{overview?.unanswered_count || 0}</div>
            </div>
            <div className="kpi-icon-box" style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#FBBF24' }}>
              <AlertCircle size={22} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="kpi-trend warning">Actionable Work</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Needs Approval</span>
          </div>
          <svg className="sparkline-svg" viewBox="0 0 100 25" preserveAspectRatio="none">
            <path d="M0,8 Q40,20 70,12 T100,18" fill="none" stroke="#F59E0B" strokeWidth="2" opacity="0.7" />
          </svg>
        </div>

        {/* KPI 4 - Critical Risk Flags */}
        <div className="glass-panel kpi-card" style={{ borderLeft: '3px solid #F43F5E', background: overview?.critical_count > 0 ? 'rgba(244, 63, 94, 0.08)' : 'var(--glass-bg)' }}>
          <div className="kpi-header">
            <div>
              <div className="kpi-title" style={{ color: '#F87171' }}>Critical Risk Flags</div>
              <div className="kpi-value" style={{ color: overview?.critical_count > 0 ? '#F87171' : 'var(--text-main)' }}>
                {overview?.critical_count || 0}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: 'rgba(244, 63, 94, 0.2)', color: '#F87171' }}>
              <ShieldAlert size={22} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className={`kpi-trend ${overview?.critical_count > 0 ? 'critical' : 'positive'}`}>
              {overview?.critical_count > 0 ? 'Mode 3 Active' : 'Zero Threats'}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Safety Guard</span>
          </div>
          <svg className="sparkline-svg" viewBox="0 0 100 25" preserveAspectRatio="none">
            <path d="M0,20 Q50,22 80,10 T100,5" fill="none" stroke="#F43F5E" strokeWidth="2" opacity="0.7" />
          </svg>
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Sentiment Analytics Card */}
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '800' }}>Customer Sentiment</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Sentiment trend · Last 30 days</p>
            </div>
            <div style={{ fontSize: '11px', background: 'rgba(99, 102, 241, 0.15)', color: '#A5B4FC', padding: '4px 10px', borderRadius: '12px', fontWeight: '700' }}>
              AI Multi-Agent Audit
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Positive */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: '#34D399', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  🟢 Positive
                </span>
                <span style={{ fontWeight: '700' }}>{posCount} reviews ({posPct}%)</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '6px', height: '10px', overflow: 'hidden' }}>
                <div
                  style={{
                    background: 'linear-gradient(90deg, #10B981, #34D399)',
                    height: '100%',
                    width: `${posPct}%`,
                    transition: 'width 0.8s ease'
                  }}
                />
              </div>
            </div>

            {/* Neutral */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: '#FBBF24', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  🟡 Neutral
                </span>
                <span style={{ fontWeight: '700' }}>{neuCount} reviews ({neuPct}%)</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '6px', height: '10px', overflow: 'hidden' }}>
                <div
                  style={{
                    background: 'linear-gradient(90deg, #F59E0B, #FBBF24)',
                    height: '100%',
                    width: `${neuPct}%`,
                    transition: 'width 0.8s ease'
                  }}
                />
              </div>
            </div>

            {/* Negative */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: '#F87171', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  🔴 Negative
                </span>
                <span style={{ fontWeight: '700' }}>{negCount} reviews ({negPct}%)</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '6px', height: '10px', overflow: 'hidden' }}>
                <div
                  style={{
                    background: 'linear-gradient(90deg, #F43F5E, #F87171)',
                    height: '100%',
                    width: `${negPct}%`,
                    transition: 'width 0.8s ease'
                  }}
                />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)' }}>
            <span>Overall Sentiment Index</span>
            <strong style={{ color: posPct >= 60 ? '#34D399' : '#FBBF24' }}>
              {posPct >= 60 ? 'Strongly Positive (Healthy)' : 'Needs Monitoring'}
            </strong>
          </div>
        </div>

        {/* Pending Approval Queue Card */}
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '800' }}>Pending Approval Queue</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Human-in-the-Loop review drafts</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={onNavigateToReviews}>
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {pendingReviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <CheckCircle2 size={42} style={{ color: '#10B981', marginBottom: '10px' }} />
              <h4 style={{ color: 'var(--text-main)', fontSize: '15px' }}>Inbox Clean!</h4>
              <p style={{ fontSize: '13px' }}>All incoming customer reviews have been addressed.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {pendingReviews.slice(0, 3).map((rev) => {
                const isCritical = rev.urgency === 'critical' || rev.status === 'flagged_critical';
                return (
                  <div
                    key={rev.id}
                    style={{
                      background: 'var(--input-bg)',
                      padding: '14px 16px',
                      borderRadius: 'var(--radius-sm)',
                      border: isCritical ? '1px solid #F43F5E' : '1px solid var(--glass-border)',
                      transition: 'all 0.2s ease',
                      cursor: 'pointer'
                    }}
                    onClick={onNavigateToReviews}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-main)' }}>{rev.reviewer_name}</span>
                        <div>{renderStars(rev.rating)}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <span className={`badge badge-${rev.sentiment || 'neutral'}`} style={{ fontSize: '9px' }}>
                          {rev.sentiment}
                        </span>
                        {isCritical && (
                          <span className="badge badge-critical" style={{ fontSize: '9px' }}>
                            CRITICAL
                          </span>
                        )}
                      </div>
                    </div>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      "{rev.review_text}"
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
