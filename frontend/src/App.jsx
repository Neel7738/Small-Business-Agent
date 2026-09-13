import React, { useState, useEffect } from 'react';
import AI3DBackground from './components/AI3DBackground';
import TopHeader from './components/TopHeader';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import ReviewInbox from './components/ReviewInbox';
import InsightsPage from './components/InsightsPage';
import SettingsPage from './components/SettingsPage';
import SimulatorModal from './components/SimulatorModal';
import NotificationToast from './components/NotificationToast';

export default function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('reviewpilot_theme') || 'dark';
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [overview, setOverview] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [insights, setInsights] = useState(null);
  const [businessInfo, setBusinessInfo] = useState(null);
  const [llmStatus, setLlmStatus] = useState(null);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('reviewpilot_theme', theme);
  }, [theme]);

  // Toast Helper
  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleDismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const checkLlmStatus = async () => {
    try {
      const res = await fetch('/api/llm/status');
      if (res.ok) {
        const data = await res.json();
        setLlmStatus(data);
        return data;
      }
    } catch (err) {
      console.error('Error checking LLM status:', err);
      setLlmStatus({
        status: 'offline',
        mode: 'heuristic_fallback',
        message: 'Backend connection error checking LLM status.'
      });
    }
  };

  const fetchData = async () => {
    try {
      // Auth Status
      const authRes = await fetch('/api/auth/status');
      if (authRes.ok) {
        const authData = await authRes.json();
        setBusinessInfo(authData.business);
      }

      // Overview KPI Metrics
      const overviewRes = await fetch('/api/analytics/overview');
      if (overviewRes.ok) {
        const overviewData = await overviewRes.json();
        setOverview(overviewData);
      }

      // Reviews List
      const reviewsRes = await fetch('/api/reviews');
      if (reviewsRes.ok) {
        const reviewsData = await reviewsRes.json();
        setReviews(reviewsData);
      }

      // Insights
      const insightsRes = await fetch('/api/analytics/insights');
      if (insightsRes.ok) {
        const insightsData = await insightsRes.json();
        setInsights(insightsData);
      }

      // Local LLM Health Status
      await checkLlmStatus();
    } catch (err) {
      console.error('Error fetching data from FastAPI backend:', err);
      addToast('Connection error fetching data from backend server', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(checkLlmStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = async (responseId) => {
    try {
      await fetch(`/api/responses/${responseId}/approve`, { method: 'POST' });
      addToast('Response approved & published to Google Business Profile!', 'success');
      await fetchData();
    } catch (err) {
      addToast('Failed to approve response', 'danger');
    }
  };

  const handleReject = async (responseId) => {
    try {
      await fetch(`/api/responses/${responseId}/reject`, { method: 'POST' });
      addToast('Draft response rejected', 'warning');
      await fetchData();
    } catch (err) {
      addToast('Failed to reject response', 'danger');
    }
  };

  const handleEditResponse = async (responseId, text) => {
    try {
      await fetch(`/api/responses/${responseId}/edit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ edited_text: text })
      });
      addToast('Draft response updated successfully', 'info');
    } catch (err) {
      addToast('Failed to save edited response', 'danger');
    }
  };

  const handleRegenerateResponse = async (reviewId, tone) => {
    try {
      await fetch(`/api/responses/review/${reviewId}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ custom_tone: tone })
      });
      addToast('New response drafted by AI agent!', 'success');
      await fetchData();
    } catch (err) {
      addToast('Failed to regenerate response', 'danger');
    }
  };

  const handleSimulate = async (name, rating, text) => {
    try {
      await fetch(`/api/reviews/simulate?reviewer_name=${encodeURIComponent(name)}&rating=${rating}&review_text=${encodeURIComponent(text)}`, {
        method: 'POST'
      });
      addToast('Synthetic review injected into multi-agent pipeline!', 'success');
      await fetchData();
    } catch (err) {
      addToast('Failed to simulate test review', 'danger');
    }
  };

  const handleConnectGoogle = async () => {
    try {
      const res = await fetch('/api/auth/google/url');
      if (res.ok) {
        const data = await res.json();
        window.location.href = data.auth_url;
      }
    } catch (err) {
      addToast('Failed to get Google OAuth URL', 'danger');
    }
  };

  const unansweredCount = overview?.unanswered_count || 0;
  const criticalCount = overview?.critical_count || 0;

  return (
    <div className="app-container">
      {/* Interactive Ambient 3D WebGL / Grid Background Layer */}
      <AI3DBackground theme={theme} />

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        unansweredCount={unansweredCount}
        criticalCount={criticalCount}
        businessInfo={businessInfo}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
      />

      {/* Main App Workspace Area */}
      <div className="main-wrapper">
        {/* Global Sticky Header */}
        <TopHeader
          activeTab={activeTab}
          onRefresh={fetchData}
          criticalCount={criticalCount}
          unansweredCount={unansweredCount}
          llmStatus={llmStatus}
          onCheckLlmStatus={checkLlmStatus}
          theme={theme}
          onToggleTheme={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
        />

        {/* Page View Body */}
        <main className="main-content">
          {loading ? (
            <div style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '8px' }}>
                Initializing ReviewPilot AI Agent System...
              </div>
              <p style={{ fontSize: '13px' }}>Connecting to FastAPI backend & Google Business Profile APIs...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardOverview
                  overview={overview}
                  reviews={reviews}
                  onNavigateToReviews={() => setActiveTab('reviews')}
                />
              )}

              {activeTab === 'reviews' && (
                <ReviewInbox
                  reviews={reviews}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  onEditResponse={handleEditResponse}
                  onRegenerateResponse={handleRegenerateResponse}
                />
              )}

              {activeTab === 'insights' && <InsightsPage insights={insights} />}

              {activeTab === 'settings' && (
                <SettingsPage
                  businessInfo={businessInfo}
                  onConnectGoogle={handleConnectGoogle}
                  llmStatus={llmStatus}
                  onCheckLlmStatus={checkLlmStatus}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Google Review Simulator Modal */}
      <SimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        onSimulate={handleSimulate}
      />

      {/* Notification Toast Stack */}
      <NotificationToast toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}
