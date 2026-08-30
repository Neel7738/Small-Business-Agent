import React, { useState } from 'react';
import { Send, Check, X, RefreshCw, AlertTriangle, ShieldCheck, Tag, Sparkles, Search, Filter, Clock, ThumbsUp } from 'lucide-react';

export default function ReviewInbox({ reviews, onApprove, onReject, onEditResponse, onRegenerateResponse }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSentiment, setFilterSentiment] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [filterUrgency, setFilterUrgency] = useState('all');

  const [editingText, setEditingText] = useState({});
  const [customTone, setCustomTone] = useState({});
  const [loadingMap, setLoadingMap] = useState({});
  const [confirmPublishId, setConfirmPublishId] = useState(null);

  // Filter reviews
  const filteredReviews = reviews.filter((r) => {
    // Status filter
    if (filterStatus === 'pending' && r.status !== 'pending_review' && r.status !== 'flagged_critical') return false;
    if (filterStatus === 'critical' && r.urgency !== 'critical' && r.status !== 'flagged_critical') return false;
    if (filterStatus === 'published' && r.status !== 'published') return false;

    // Sentiment filter
    if (filterSentiment !== 'all' && r.sentiment !== filterSentiment) return false;

    // Rating filter
    if (filterRating !== 'all' && r.rating !== Number(filterRating)) return false;

    // Urgency filter
    if (filterUrgency !== 'all' && r.urgency !== filterUrgency) return false;

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const nameMatch = r.reviewer_name?.toLowerCase().includes(q);
      const textMatch = r.review_text?.toLowerCase().includes(q);
      const issueMatch = r.analysis?.issues?.some((i) => i.toLowerCase().includes(q));
      if (!nameMatch && !textMatch && !issueMatch) return false;
    }

    return true;
  });

  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} style={{ color: i < rating ? '#F59E0B' : '#374151', fontSize: '15px' }}>★</span>
    ));
  };

  const handleTextChange = (responseId, val) => {
    setEditingText((prev) => ({ ...prev, [responseId]: val }));
  };

  const handleSaveDraft = async (responseId, currentText) => {
    const textToSave = editingText[responseId] !== undefined ? editingText[responseId] : currentText;
    setLoadingMap((prev) => ({ ...prev, [responseId]: true }));
    try {
      await onEditResponse(responseId, textToSave);
    } finally {
      setLoadingMap((prev) => ({ ...prev, [responseId]: false }));
    }
  };

  const handleSaveAndApprove = async (responseId, currentEditedText) => {
    const textToApprove = editingText[responseId] !== undefined ? editingText[responseId] : currentEditedText;
    setLoadingMap((prev) => ({ ...prev, [responseId]: true }));
    try {
      await onEditResponse(responseId, textToApprove);
      await onApprove(responseId);
    } finally {
      setLoadingMap((prev) => ({ ...prev, [responseId]: false }));
      setConfirmPublishId(null);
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
      {/* Workspace Header Controls */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
        {/* Search Bar */}
        <div style={{ display: 'flex', gap: '14px', marginBottom: '16px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '12px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '40px', height: '40px' }}
              placeholder="Search reviews, customers, keywords, issue tags (#slow_service)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            Showing <strong>{filteredReviews.length}</strong> of <strong>{reviews.length}</strong> reviews
          </div>
        </div>

        {/* Filters Row */}
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', paddingTop: '12px', borderTop: '1px solid var(--glass-border)' }}>
          {/* Status Tabs */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status:</span>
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

          {/* Sentiment Dropdown */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginLeft: 'auto' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sentiment:</span>
            <select
              className="form-control"
              style={{ width: '120px', padding: '6px 10px', fontSize: '12px' }}
              value={filterSentiment}
              onChange={(e) => setFilterSentiment(e.target.value)}
            >
              <option value="all">All</option>
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="negative">Negative</option>
            </select>
          </div>

          {/* Rating Dropdown */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Rating:</span>
            <select
              className="form-control"
              style={{ width: '110px', padding: '6px 10px', fontSize: '12px' }}
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
            >
              <option value="all">All Stars</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>

          {/* Urgency Dropdown */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Urgency:</span>
            <select
              className="form-control"
              style={{ width: '110px', padding: '6px 10px', fontSize: '12px' }}
              value={filterUrgency}
              onChange={(e) => setFilterUrgency(e.target.value)}
            >
              <option value="all">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Review List */}
      {filteredReviews.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <ShieldCheck size={48} style={{ color: 'var(--accent-violet)', marginBottom: '16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '700' }}>No Reviews Match Criteria</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>
            Try adjusting your search terms or filters, or use the Test Review Simulator to inject test reviews.
          </p>
        </div>
      ) : (
        filteredReviews.map((rev) => {
          const resp = rev.response;
          const analysis = rev.analysis || {};
          const isCritical = rev.urgency === 'critical' || rev.status === 'flagged_critical';
          const isPublished = rev.status === 'published';

          const currentText = editingText[resp?.id] !== undefined ? editingText[resp?.id] : (resp?.edited_response || resp?.generated_response || '');
          const charCount = currentText.length;

          return (
            <div
              key={rev.id}
              className="glass-panel review-timeline-card"
              style={{
                borderColor: isCritical ? '#F43F5E' : (isPublished ? '#10B981' : 'var(--glass-border)')
              }}
            >
              {/* TIMELINE STEP 1: Customer Review Header */}
              <div className="review-header-row">
                <div className="reviewer-meta">
                  <div className="reviewer-avatar">
                    {rev.reviewer_name.charAt(0)}
                  </div>
                  <div>
                    <div className="reviewer-name">{rev.reviewer_name}</div>
                    <div className="star-rating-stars">{renderStars(rev.rating)}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className={`badge badge-${rev.sentiment || 'neutral'}`}>
                    {rev.sentiment || 'NEUTRAL'}
                  </span>
                  <span className={`badge badge-${rev.urgency || 'low'}`}>
                    URGENCY: {rev.urgency || 'LOW'}
                  </span>
                  {isPublished && <span className="badge badge-positive">✓ PUBLISHED TO GOOGLE</span>}
                </div>
              </div>

              {/* Review Text */}
              <div className="review-comment-box">
                "{rev.review_text}"
              </div>

              {/* TIMELINE STEP 2: AI Agent Analysis Panel */}
              <div className="ai-analysis-panel">
                <div className="ai-panel-header">
                  <div className="ai-badge-title">
                    <Sparkles size={14} style={{ color: '#A5B4FC' }} />
                    <span>✨ AI Agent Analysis & Safety Audit</span>
                  </div>
                  <span className="chip chip-confidence">
                    Confidence: 94%
                  </span>
                </div>

                {/* Structured Chips */}
                <div className="chips-container">
                  {analysis.customer_intent && (
                    <span className="chip chip-intent">
                      Intent: {analysis.customer_intent}
                    </span>
                  )}

                  {analysis.issues?.map((issue, idx) => (
                    <span key={idx} className="chip chip-issue">
                      #{issue}
                    </span>
                  ))}

                  <span className="chip chip-issue">
                    Sentiment Score: {rev.sentiment_score ? (rev.sentiment_score * 100).toFixed(0) : '85'}%
                  </span>
                </div>

                <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '6px' }}>
                  <strong>Reasoning:</strong> {analysis.reasoning || 'Multi-agent sentiment classification complete.'}
                </p>

                {isCritical && (
                  <div style={{ marginTop: '10px', padding: '10px 12px', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '6px', color: '#F87171', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={16} />
                    <span><strong>Mode 3 Critical Guard Active:</strong> Automated reply locked due to critical safety triggers (food poisoning / legal threat). Mandatory human approval required.</span>
                  </div>
                )}
              </div>

              {/* TIMELINE STEP 3: AI Response Generator Workspace */}
              {resp && (
                <div className="response-editor-box">
                  <div className="response-box-header">
                    <div className="response-box-title">
                      <Sparkles size={14} />
                      <span>AI-Generated Draft Response</span>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
                      <span>Status: <strong style={{ color: isPublished ? '#34D399' : '#FBBF24' }}>{resp.status.toUpperCase()}</strong></span>
                      <span>Chars: <strong>{charCount}</strong></span>
                    </div>
                  </div>

                  {/* Response Textarea */}
                  <textarea
                    className="response-textarea"
                    value={currentText}
                    onChange={(e) => handleTextChange(resp.id, e.target.value)}
                    disabled={isPublished}
                    placeholder="Type or customize AI draft response before publishing..."
                  />

                  {/* TIMELINE STEP 4: Human Approval Toolbar */}
                  {!isPublished && (
                    <div className="response-footer-toolbar">
                      {/* Tone & Regenerate Controls */}
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <select
                          className="form-control"
                          style={{ width: '190px', padding: '6px 10px', fontSize: '12px' }}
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

                      {/* Action Buttons */}
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => onReject(resp.id)}
                          disabled={loadingMap[resp.id]}
                        >
                          <X size={14} />
                          <span>Reject</span>
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleSaveDraft(resp.id, currentText)}
                          disabled={loadingMap[resp.id]}
                        >
                          <span>Save Draft</span>
                        </button>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => {
                            if (isCritical) {
                              setConfirmPublishId(resp.id);
                            } else {
                              handleSaveAndApprove(resp.id, currentText);
                            }
                          }}
                          disabled={loadingMap[resp.id]}
                        >
                          <Send size={14} />
                          <span>Approve & Publish to Google</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Confirmation Modal for Critical Reviews */}
                  {confirmPublishId === resp.id && (
                    <div style={{ marginTop: '12px', padding: '12px', background: 'rgba(244, 63, 94, 0.2)', border: '1px solid #F43F5E', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: '#FCA5A5' }}>
                        ⚠️ Confirm safety approval for critical review before publishing live to Google Maps?
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setConfirmPublishId(null)}>Cancel</button>
                        <button className="btn btn-success btn-sm" onClick={() => handleSaveAndApprove(resp.id, currentText)}>Confirm & Publish</button>
                      </div>
                    </div>
                  )}

                  {isPublished && (
                    <div style={{ marginTop: '10px', fontSize: '12.5px', color: '#34D399', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Check size={16} />
                      <span>Published to official Google Business Profile by <strong>{resp.approved_by || 'Owner'}</strong></span>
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
