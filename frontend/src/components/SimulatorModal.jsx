import React, { useState } from 'react';
import { X, Sparkles, AlertTriangle } from 'lucide-react';

export default function SimulatorModal({ isOpen, onClose, onSimulate }) {
  const [reviewerName, setReviewerName] = useState('Alex Rivera');
  const [rating, setRating] = useState(2);
  const [reviewText, setReviewText] = useState('The food was great but we waited almost 45 minutes for our table!');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSimulate(reviewerName, Number(rating), reviewText);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const presetExamples = [
    {
      name: 'Claire Bennett',
      rating: 5,
      text: 'Exquisite dining! The truffle pasta and tiramisu were out of this world. Highly recommend!'
    },
    {
      name: 'Tom Hollander',
      rating: 2,
      text: 'Food was great but the service was extremely slow. Waited almost 45 minutes!'
    },
    {
      name: 'Rachel Green',
      rating: 1,
      text: 'WARNING: Got severe food poisoning from the seafood pasta! Sick all night and contacting my lawyer!'
    }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={20} style={{ color: '#FFFFFF' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Google Review Simulator</h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Multi-Agent AI Review Pipeline Test</p>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose} style={{ padding: '6px' }}>
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: '1.6' }}>
          Inject a synthetic customer review into the live system to evaluate Agent 2 (Review Analyzer), Agent 4 (Safety Guard), and Agent 3 (Response Generator) in real time.
        </p>

        {/* Quick Presets */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.6px', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
            Select Test Preset:
          </label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {presetExamples.map((p, i) => (
              <button
                key={i}
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '11.5px' }}
                onClick={() => {
                  setReviewerName(p.name);
                  setRating(p.rating);
                  setReviewText(p.text);
                }}
              >
                Preset #{i + 1} ({p.rating}★)
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Customer / Reviewer Name</label>
            <input
              className="form-control"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Star Rating (1 - 5)</label>
            <select
              className="form-control"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={5}>5 Stars (Positive Praise)</option>
              <option value={4}>4 Stars (Good)</option>
              <option value={3}>3 Stars (Neutral / Mixed)</option>
              <option value={2}>2 Stars (Negative / Delay)</option>
              <option value={1}>1 Star (Critical Risk / Complaint)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Google Review Comment Text</label>
            <textarea
              className="form-control"
              style={{ minHeight: '90px', resize: 'vertical' }}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              <Sparkles size={16} />
              <span>{isSubmitting ? 'Running AI Agents...' : 'Inject & Run AI Pipeline'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
