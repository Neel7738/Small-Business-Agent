import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import ReviewInbox from './components/ReviewInbox';
import InsightsPage from './components/InsightsPage';
import SettingsPage from './components/SettingsPage';
import SimulatorModal from './components/SimulatorModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [overview, setOverview] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [insights, setInsights] = useState(null);
  const [businessInfo, setBusinessInfo] = useState(null);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [loading, setLoading] = useState(true);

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
    } catch (err) {
      console.error('Error fetching data from FastAPI backend:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (responseId) => {
    await fetch(`/api/responses/${responseId}/approve`, { method: 'POST' });
    await fetchData();
  };

  const handleReject = async (responseId) => {
    await fetch(`/api/responses/${responseId}/reject`, { method: 'POST' });
    await fetchData();
  };

  const handleEditResponse = async (responseId, text) => {
    await fetch(`/api/responses/${responseId}/edit`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ edited_text: text })
    });
  };

  const handleRegenerateResponse = async (reviewId, tone) => {
    await fetch(`/api/responses/review/${reviewId}/regenerate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ custom_tone: tone })
    });
    await fetchData();
  };

  const handleSimulate = async (name, rating, text) => {
    await fetch(`/api/reviews/simulate?reviewer_name=${encodeURIComponent(name)}&rating=${rating}&review_text=${encodeURIComponent(text)}`, {
      method: 'POST'
    });
    await fetchData();
  };

  const handleConnectGoogle = async () => {
    const res = await fetch('/api/auth/google/url');
    if (res.ok) {
      const data = await res.json();
      window.location.href = data.auth_url;
    }
  };

  const unansweredCount = overview?.unanswered_count || 0;
  const criticalCount = overview?.critical_count || 0;

  return (
    <div className="app-container">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        unansweredCount={unansweredCount}
        criticalCount={criticalCount}
        businessInfo={businessInfo}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
      />

      <main className="main-content">
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '18px', fontWeight: '600' }}>Initializing ReviewPilot AI Agent...</div>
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
              />
            )}
          </>
        )}
      </main>

      <SimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        onSimulate={handleSimulate}
      />
    </div>
  );
}
