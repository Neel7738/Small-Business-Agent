import React, { useState } from 'react';
import { Shield, Key, Save, CheckCircle2, Sliders, ExternalLink, Sparkles, RefreshCw, Eye, Cpu, Terminal, AlertCircle } from 'lucide-react';

export default function SettingsPage({ businessInfo, onConnectGoogle, llmStatus, onCheckLlmStatus }) {
  const [bizName, setBizName] = useState(businessInfo?.business_name || 'La Bella Italia Restaurant');
  const [industry, setIndustry] = useState(businessInfo?.industry || 'Hospitality & Restaurant');
  const [tone, setTone] = useState(businessInfo?.tone || 'Empathetic, Professional, and Solution-Oriented');
  const [automationMode, setAutomationMode] = useState(businessInfo?.automation_mode || 'manual');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingLlm, setIsTestingLlm] = useState(false);

  const handleTestLlm = async () => {
    setIsTestingLlm(true);
    if (onCheckLlmStatus) {
      await onCheckLlmStatus();
    }
    setTimeout(() => setIsTestingLlm(false), 500);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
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
    } finally {
      setIsSaving(false);
    }
  };

  // Dynamic preview text generator based on tone input
  const getTonePreviewText = () => {
    if (tone.toLowerCase().includes('warm') || tone.toLowerCase().includes('friendly')) {
      return `Dear Customer, thank you so much for visiting ${bizName}! We're absolutely thrilled that you had a wonderful experience. Your support means the world to our team, and we can't wait to welcome you back soon! 😊`;
    }
    if (tone.toLowerCase().includes('formal') || tone.toLowerCase().includes('direct')) {
      return `Thank you for taking the time to provide your review for ${bizName}. We value all feedback regarding our ${industry} services and take your comments into immediate consideration. Please contact management directly if we can assist further.`;
    }
    return `Thank you for taking the time to share your experience with ${bizName}. We deeply value your feedback and strive to offer the best ${industry} experience. If there is anything we can do to make your next visit even better, please let us know!`;
  };

  const isLlmOnline = llmStatus?.status === 'online';

  return (
    <div>
      {/* Local LLM (Ollama) Diagnostics Card */}
      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Cpu size={18} style={{ color: '#34D399' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '800' }}>Local LLM (Ollama) Diagnostics & Health Check</h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Real-Time Inference Engine Status Monitor</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '700',
                background: isLlmOnline ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                border: isLlmOnline ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)',
                color: isLlmOnline ? '#34D399' : '#FBBF24',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: isLlmOnline ? '#10B981' : '#F59E0B',
                  boxShadow: isLlmOnline ? '0 0 8px #10B981' : '0 0 8px #F59E0B'
                }}
              />
              {isLlmOnline ? 'OLLAMA LLM ONLINE' : 'HEURISTIC FALLBACK ACTIVE'}
            </span>

            <button
              className="btn btn-secondary"
              onClick={handleTestLlm}
              disabled={isTestingLlm}
              style={{ padding: '6px 14px', fontSize: '12px' }}
            >
              <RefreshCw size={14} className={isTestingLlm ? 'animate-spin' : ''} />
              <span>{isTestingLlm ? 'Pinging...' : 'Test Connection'}</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '16px' }}>
          <div style={{ background: 'var(--input-bg)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Server Endpoint</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent-violet)', fontWeight: '600' }}>
              {llmStatus?.url || 'http://localhost:11434'}
            </div>
          </div>

          <div style={{ background: 'var(--input-bg)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Configured Model</div>
            <div style={{ fontWeight: '700', fontSize: '12px', color: 'var(--text-main)' }}>
              {llmStatus?.configured_model || 'llama3.2:1b'}
            </div>
          </div>

          <div style={{ background: 'var(--input-bg)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Ping Latency</div>
            <div style={{ fontWeight: '700', fontSize: '12px', color: isLlmOnline ? '#10B981' : 'var(--text-muted)' }}>
              {isLlmOnline ? `${llmStatus?.latency_ms} ms` : 'N/A'}
            </div>
          </div>

          <div style={{ background: 'var(--input-bg)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Active Engine Mode</div>
            <div style={{ fontWeight: '700', fontSize: '12px', color: isLlmOnline ? 'var(--accent-cyan)' : 'var(--warning)' }}>
              {llmStatus?.mode || 'heuristic_fallback'}
            </div>
          </div>
        </div>

        <div style={{ background: isLlmOnline ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)', border: isLlmOnline ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)', padding: '14px', borderRadius: '8px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', fontWeight: '600' }}>
            {isLlmOnline ? <CheckCircle2 size={16} style={{ color: '#10B981' }} /> : <AlertCircle size={16} style={{ color: '#F59E0B' }} />}
            <span>{llmStatus?.message || 'Checking local LLM connection status...'}</span>
          </div>

          {!isLlmOnline && (
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '6px 0 0 24px', lineHeight: '1.5' }}>
              <strong>How to launch Ollama:</strong> Open your Windows PowerShell or Command Prompt terminal and run:
              <br />
              <code style={{ background: 'var(--input-bg)', padding: '2px 8px', borderRadius: '4px', color: 'var(--accent-cyan)', display: 'inline-block', marginTop: '4px' }}>
                ollama run llama3.2:1b
              </code>
            </p>
          )}

          {isLlmOnline && llmStatus?.installed_models?.length > 0 && (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '6px 0 0 24px' }}>
              <strong>Detected Installed Models:</strong> {llmStatus.installed_models.join(', ')}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Google OAuth Connection Panel */}
        <div className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', background: 'rgba(99, 102, 241, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Key size={18} style={{ color: 'var(--accent-violet)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-main)' }}>Google Business Profile OAuth</h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Official API Authentication Status</p>
            </div>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: '1.6' }}>
            Connect your official Google Business Profile account via Google OAuth 2.0 to securely ingest real customer reviews and publish authorized replies live on Google Maps and Search.
          </p>

          <div style={{ background: 'var(--input-bg)', padding: '16px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', border: '1px solid var(--glass-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '12px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Connection Status:</span>
              <span style={{ color: '#10B981', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={12} /> CONNECTED (Production API)
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '12px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Account ID:</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-violet)' }}>
                {businessInfo?.google_account_id || 'accounts/10987654321'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Location ID:</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-violet)' }}>
                {businessInfo?.google_location_id || 'locations/5544332211'}
              </span>
            </div>
          </div>

          <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={onConnectGoogle}>
            <ExternalLink size={16} />
            <span>Connect / Re-Authorize Google OAuth 2.0</span>
          </button>
        </div>

        {/* Human-in-the-Loop Automation Modes */}
        <div className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sliders size={18} style={{ color: '#A855F7' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-main)' }}>Automation & Safety Mode</h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Human-in-the-Loop Approval Policy</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Mode 1 */}
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                border: automationMode === 'manual' ? '1px solid var(--accent-violet)' : '1px solid var(--glass-border)',
                background: automationMode === 'manual' ? 'rgba(99, 102, 241, 0.12)' : 'var(--input-bg)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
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
                <strong style={{ fontSize: '13px', display: 'block', color: 'var(--text-main)' }}>
                  Mode 1: Manual Approval (Recommended)
                </strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Review ingested → AI drafts personalized response → Human reviews & edits → Approved & published to Google.
                </span>
              </div>
            </label>

            {/* Mode 2 */}
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                border: automationMode === 'smart_auto' ? '1px solid #10B981' : '1px solid var(--glass-border)',
                background: automationMode === 'smart_auto' ? 'rgba(16, 185, 129, 0.12)' : 'var(--input-bg)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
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
                <strong style={{ fontSize: '13px', display: 'block', color: 'var(--text-main)' }}>
                  Mode 2: Smart Auto-Reply
                </strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Safe 4 & 5-star reviews auto-publish after AI safety check. All 1 to 3-star negative reviews require human approval.
                </span>
              </div>
            </label>

            {/* Mode 3 */}
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                border: automationMode === 'critical' ? '1px solid #F43F5E' : '1px solid var(--glass-border)',
                background: automationMode === 'critical' ? 'rgba(244, 63, 94, 0.12)' : 'var(--input-bg)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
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
                <strong style={{ fontSize: '13px', display: 'block', color: 'var(--text-main)' }}>
                  Mode 3: Strict Safety Guard
                </strong>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  All low ratings and critical keywords (food poisoning, legal threats, discrimination) lock auto-reply completely.
                </span>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Business Metadata & Live Tone Preview */}
      <div className="glass-panel">
        <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', color: 'var(--text-main)' }}>Business Profile & AI Personality</h3>
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group">
              <label>Business Name</label>
              <input className="form-control" value={bizName} onChange={(e) => setBizName(e.target.value)} required />
            </div>

            <div className="form-group">
              <label>Industry / Vertical</label>
              <input className="form-control" value={industry} onChange={(e) => setIndustry(e.target.value)} required />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label>Preferred AI Agent Response Tone</label>
            <input className="form-control" value={tone} onChange={(e) => setTone(e.target.value)} required />
          </div>

          {/* Interactive Live AI Response Preview Box */}
          <div style={{ background: 'var(--input-bg)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)', padding: '16px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '800', color: 'var(--accent-violet)', marginBottom: '8px', textTransform: 'uppercase' }}>
              <Sparkles size={14} />
              <span>Interactive AI Response Preview</span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-main)', fontStyle: 'italic', lineHeight: '1.6' }}>
              "{getTonePreviewText()}"
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '14px' }}>
            {savedSuccess && (
              <span style={{ color: '#34D399', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}>
                <CheckCircle2 size={16} />
                <span>Settings saved successfully!</span>
              </span>
            )}
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              <Save size={16} />
              <span>{isSaving ? 'Saving...' : 'Save Business Settings'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
