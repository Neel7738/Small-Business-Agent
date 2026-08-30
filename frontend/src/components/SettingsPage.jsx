import React, { useState } from 'react';
import { Shield, Key, Save, CheckCircle2, Sliders, ExternalLink } from 'lucide-react';

export default function SettingsPage({ businessInfo, onConnectGoogle }) {
  const [bizName, setBizName] = useState(businessInfo?.business_name || 'La Bella Italia');
  const [industry, setIndustry] = useState(businessInfo?.industry || 'Hospitality & Restaurant');
  const [tone, setTone] = useState(businessInfo?.tone || 'Empathetic, Professional, and Solution-Oriented');
  const [automationMode, setAutomationMode] = useState(businessInfo?.automation_mode || 'manual');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/auth/business', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_name: bizName,
          industry: industry,
          tone: tone,
          automation_mode: automationMode
        })
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to update business settings:', err);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Settings & Google Integration</h2>
          <p>Configure Google Business Profile OAuth connection, AI agent response tones, and automation guardrails</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Google OAuth Panel */}
        <div className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <Key size={20} style={{ color: 'var(--accent-primary)' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Google Business Profile OAuth</h3>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: '1.6' }}>
            Connect your official Google Business Profile account via Google OAuth 2.0 to securely ingest real customer reviews and publish authorized replies directly to Google Maps and Search.
          </p>

          <div style={{ background: 'rgba(0,0,0,0.25)', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Connection Status:</span>
              <span style={{ color: '#10b981', fontWeight: '700' }}>CONNECTED (Sandbox / Production)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Account ID:</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{businessInfo?.google_account_id || 'accounts/10987654321'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Location ID:</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{businessInfo?.google_location_id || 'locations/5544332211'}</span>
            </div>
          </div>

          <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={onConnectGoogle}>
            <ExternalLink size={16} />
            <span>Connect / Re-Authorize Google OAuth 2.0</span>
          </button>
        </div>

        {/* Human-in-the-Loop Mode Selector */}
        <div className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <Sliders size={20} style={{ color: '#a855f7' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Automation & Safety Mode</h3>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Control how AI agent responses are reviewed before publishing to Google.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '12px',
                borderRadius: '8px',
                border: automationMode === 'manual' ? '1px solid #6366f1' : '1px solid var(--panel-border)',
                background: automationMode === 'manual' ? 'rgba(99,102,241,0.1)' : 'transparent',
                cursor: 'pointer'
              }}
            >
              <input
                type="radio"
                name="mode"
                value="manual"
                checked={automationMode === 'manual'}
                onChange={() => setAutomationMode('manual')}
                style={{ marginTop: '3px' }}
              />
              <div>
                <strong style={{ fontSize: '13px', display: 'block' }}>Mode 1: Manual Approval (Recommended)</strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Review → AI drafts response → Human reviews & edits → Publish to Google.
                </span>
              </div>
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '12px',
                borderRadius: '8px',
                border: automationMode === 'smart_auto' ? '1px solid #10b981' : '1px solid var(--panel-border)',
                background: automationMode === 'smart_auto' ? 'rgba(16,185,129,0.1)' : 'transparent',
                cursor: 'pointer'
              }}
            >
              <input
                type="radio"
                name="mode"
                value="smart_auto"
                checked={automationMode === 'smart_auto'}
                onChange={() => setAutomationMode('smart_auto')}
                style={{ marginTop: '3px' }}
              />
              <div>
                <strong style={{ fontSize: '13px', display: 'block' }}>Mode 2: Smart Auto-Reply</strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Safe 4 & 5-star reviews auto-publish after AI safety check. Negative reviews require approval.
                </span>
              </div>
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '12px',
                borderRadius: '8px',
                border: automationMode === 'critical' ? '1px solid #f43f5e' : '1px solid var(--panel-border)',
                background: automationMode === 'critical' ? 'rgba(244,63,94,0.1)' : 'transparent',
                cursor: 'pointer'
              }}
            >
              <input
                type="radio"
                name="mode"
                value="critical"
                checked={automationMode === 'critical'}
                onChange={() => setAutomationMode('critical')}
                style={{ marginTop: '3px' }}
              />
              <div>
                <strong style={{ fontSize: '13px', display: 'block' }}>Mode 3: Strict Safety Guard</strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  All low ratings and critical keywords (food poisoning, legal threats) lock auto-reply completely.
                </span>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Business Metadata Form */}
      <div className="glass-panel" style={{ marginTop: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Business Profile & AI Personality</h3>
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div className="form-group">
              <label>Business Name</label>
              <input className="form-control" value={bizName} onChange={(e) => setBizName(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Industry</label>
              <input className="form-control" value={industry} onChange={(e) => setIndustry(e.target.value)} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label>Preferred Agent Response Tone</label>
            <input className="form-control" value={tone} onChange={(e) => setTone(e.target.value)} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px' }}>
            {savedSuccess && (
              <span style={{ color: '#10b981', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} />
                <span>Settings saved successfully!</span>
              </span>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              <span>Save Business Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
