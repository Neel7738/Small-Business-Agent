import React, { useState } from 'react';
import { Send, Check, X, RefreshCw, AlertTriangle, ShieldCheck, Tag, Sparkles } from 'lucide-react';

export default function ReviewInbox({ reviews, onApprove, onReject, onEditResponse, onRegenerateResponse }) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSentiment, setFilterSentiment] = useState('all');
  const [editingText, setEditingText] = useState({});
  const [customTone, setCustomTone] = useState({});
  const [loadingMap, setLoadingMap] = useState({});

  const filteredReviews = reviews.filter((r) => {
    if (filterStatus === 'pending' && r.status !== 'pending_review' && r.status !== 'flagged_critical') return false;
    if (filterStatus === 'critical' && r.urgency !== 'critical' && r.status !== 'flagged_critical') return false;
    if (filterStatus === 'published' && r.status !== 'published') return false;
    if (filterSentiment !== 'all' && r.sentiment !== filterSentiment) return false;
    return true;
  });

  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} style={{ color: i < rating ? '#f59e0b' : '#374151', fontSize: '16px' }}>★</span>
    ));
  };

  const handleTextChange = (responseId, val) => {
    setEditingText((prev) => ({ ...prev, [responseId]: val }));
  };

  const handleSaveAndApprove = async (responseId, currentEditedText) => {
    const textToApprove = editingText[responseId] !== undefined ? editingText[responseId] : currentEditedText;
    setLoadingMap((prev) => ({ ...prev, [responseId]: true }));
    try {
      await onEditResponse(responseId, textToApprove);
      await onApprove(responseId);
    } finally {
      setLoadingMap((prev) => ({ ...prev, [responseId]: false }));
    }
  };

  const handleRegenerate = async (reviewId, responseId) => {
    const tone = customTone[reviewId] || 'Empathetic & Professional';
    setLoadingMap((prev) => ({ ...prev, [responseId || reviewId]: true }));
    try {
      await onRegenerateResponse(reviewId, tone);
      if (responseId) {
        setEditingText((prev) => {
          const next = { ...prev };
          delete next[responseId];
          return next;
        });
      }
    } finally {
      setLoadingMap((prev) => ({ ...prev, [responseId || reviewId]: false }));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Review Management Inbox</h2>
          <p>Human-in-the-Loop approval queue with AI response generator & safety validation</p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>STATUS:</span>
            <button
              className={`btn btn-sm ${filterStatus === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('all')}
            >
              All ({reviews.length})
            </button>
            <button
              className={`btn btn-sm ${filterStatus === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('pending')}
            >
              Pending ({reviews.filter(r => r.status === 'pending_review' || r.status === 'flagged_critical').length})
            </button>
            <button
              className={`btn btn-sm ${filterStatus === 'critical' ? 'btn-danger' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('critical')}
            >
              Critical Risk ({reviews.filter(r => r.urgency === 'critical' || r.status === 'flagged_critical').length})
            </button>
            <button
              className={`btn btn-sm ${filterStatus === 'published' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus('published')}
            >
              Published ({reviews.filter(r => r.status === 'published').length})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginLeft: 'auto' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>SENTIMENT:</span>
            <select
              className="form-control"
              style={{ width: '130px', padding: '6px 10px', fontSize: '12px' }}
              value={filterSentiment}
              onChange={(e) => setFilterSentiment(e.target.value)}
            >
              <option value="all">All</option>
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="negative">Negative</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '50px' }}>
          <ShieldCheck size={48} style={{ color: 'var(--accent-primary)', marginBottom: '12px' }} />
          <h3>No Reviews Match Criteria</h3>
          <p style={{ color: 'var(--text-muted)' }}>Try adjusting your filters or use the Test Review Simulator.</p>
        </div>
      ) : (
        filteredReviews.map((rev) => {
          const resp = rev.response;
          const analysis = rev.analysis || {};
          const isCritical = rev.urgency === 'critical' || rev.status === 'flagged_critical';
          const isPublished = rev.status === 'published';
          const isPending = rev.status === 'pending_review' || rev.status === 'flagged_critical';

          const currentText = editingText[resp?.id] !== undefined ? editingText[resp?.id] : (resp?.edited_response || resp?.generated_response || '');

          return (
            <div
              key={rev.id}
              className="glass-panel review-card"
              style={{
                borderColor: isCritical ? '#f43f5e' : (isPublished ? '#10b981' : 'var(--panel-border)')
              }}
            >
              <div className="review-header">
                <div className="reviewer-meta">
                  <div className="avatar">{rev.reviewer_name.charAt(0)}</div>
                  <div>
                    <div className="reviewer-name">{rev.reviewer_name}</div>
                    <div className="star-rating">{renderStars(rev.rating)}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className={`badge badge-${rev.sentiment || 'neutral'}`}>
                    {rev.sentiment || 'NEUTRAL'}
                  </span>
                  <span className={`badge badge-${rev.urgency || 'low'}`}>
                    URGENCY: {rev.urgency || 'LOW'}
                  </span>
                  {isPublished && <span className="badge badge-positive">✓ PUBLISHED</span>}
                </div>
              </div>

              {/* Customer Review Text */}
              <div className="review-text-content">
                "{rev.review_text}"
              </div>

              {/* AI Agent Analysis Output */}
              <div className="ai-analysis-box">
                <div className="ai-analysis-header">
                  <Sparkles size={14} />
                  <span>AI Agent Analysis & Safety Audit</span>
                </div>

                <div className="tags-row">
                  {analysis.customer_intent && (
                    <span className="issue-tag" style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#a5b4fc' }}>
                      Intent: {analysis.customer_intent}
                    </span>
                  )}

                  {analysis.issues?.map((issue, idx) => (
                    <span key={idx} className="issue-tag">
                      #{issue}
                    </span>
                  ))}
                </div>

                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  <strong>Reasoning:</strong> {analysis.reasoning || 'Standard review classification complete.'}
                </p>

                {isCritical && (
                  <div style={{ marginTop: '10px', padding: '8px 12px', background: 'rgba(244, 63, 94, 0.15)', borderRadius: '6px', color: '#f87171', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <AlertTriangle size={14} />
                    <span>Mode 3 Safety Guard Active: Mandatory human approval required due to high risk content.</span>
                  </div>
                )}
              </div>

              {/* Response Draft Box */}
              {resp && (
                <div className="response-box">
                  <div className="response-header">
                    <h5>AI-Generated Draft Response</h5>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      Status: {resp.status.toUpperCase()}
                    </span>
                  </div>

                  <textarea
                    className="response-textarea"
                    value={currentText}
                    onChange={(e) => handleTextChange(resp.id, e.target.value)}
                    disabled={isPublished}
                    placeholder="Type or modify draft response..."
                  />

                  {!isPublished && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      {/* Regenerate Controls */}
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <select
                          className="form-control"
                          style={{ width: '180px', padding: '6px 10px', fontSize: '12px' }}
                          value={customTone[rev.id] || 'Empathetic & Professional'}
                          onChange={(e) => setCustomTone({ ...customTone, [rev.id]: e.target.value })}
                        >
                          <option value="Empathetic, Professional, and Solution-Oriented">Empathetic & Professional</option>
                          <option value="Warm, Grateful, and Friendly">Warm & Friendly</option>
                          <option value="Formal, Direct, and Apologetic">Formal & Direct</option>
                        </select>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleRegenerate(rev.id, resp.id)}
                          disabled={loadingMap[resp.id]}
                        >
                          <RefreshCw size={12} className={loadingMap[resp.id] ? 'animate-spin' : ''} />
                          <span>Re-Draft</span>
                        </button>
                      </div>

                      {/* Approve / Reject Actions */}
                      <div className="response-actions">
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => onReject(resp.id)}
                          disabled={loadingMap[resp.id]}
                        >
                          <X size={14} />
                          <span>Reject</span>
                        </button>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleSaveAndApprove(resp.id, currentText)}
                          disabled={loadingMap[resp.id]}
                        >
                          <Send size={14} />
                          <span>Approve & Publish to Google</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {isPublished && (
                    <div style={{ fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Check size={14} />
                      <span>Published to Google Business Profile by {resp.approved_by || 'Owner'}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
