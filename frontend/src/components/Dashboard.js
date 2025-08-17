// components/Dashboard.js
import React, { useState, useEffect } from 'react';
import { getDashboardStats, getStudentResults } from '../services/api';

const Dashboard = ({ studentId }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, [studentId]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch dashboard stats and test results
      const [statsResponse, resultsResponse] = await Promise.all([
        getDashboardStats(studentId),
        getStudentResults(studentId)
      ]);

      if (statsResponse.success) {
        setDashboardData(statsResponse.data);
      }

      if (resultsResponse.success) {
        setTestResults(resultsResponse.data);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'score-excellent';
    if (percentage >= 60) return 'score-good';
    if (percentage >= 40) return 'score-average';
    return 'score-poor';
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <p>Error loading dashboard: {error}</p>
        <button className="btn btn-primary" onClick={fetchDashboardData}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 My Dashboard</h1>
        <p>Track your progress and performance</p>
      </div>

      {dashboardData && (
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <h3>{dashboardData.overview.total_tests}</h3>
              <p>Tests Taken</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <h3>{dashboardData.overview.average_score}%</h3>
              <p>Average Score</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div className="stat-content">
              <h3>{dashboardData.overview.best_score}%</h3>
              <p>Best Score</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div className="stat-content">
              <h3>{formatTime(dashboardData.overview.total_time_spent)}</h3>
              <p>Total Time</p>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-content">
        <div className="recent-tests">
          <h2>📈 Recent Test Results</h2>
          {testResults.length > 0 ? (
            <div className="test-results-table">
              <div className="table-header">
                <span>Date</span>
                <span>Test Type</span>
                <span>Score</span>
                <span>Percentage</span>
                <span>Time Taken</span>
              </div>
              {testResults.slice(0, 10).map((result) => (
                <div key={result.id} className="table-row">
                  <span>{formatDate(result.completed_at)}</span>
                  <span className="test-type">{result.test_type}</span>
                  <span>{result.correct_answers}/{result.total_questions}</span>
                  <span className={`percentage ${getScoreColor(result.percentage)}`}>
                    {parseFloat(result.percentage).toFixed(1)}%
                  </span>
                  <span>{formatTime(result.time_taken)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-tests">
              <p>No tests taken yet. Start your first test!</p>
              <button className="btn btn-primary" onClick={() => window.location.href = '/'}>
                Take a Test
              </button>
            </div>
          )}
        </div>

        {dashboardData && dashboardData.category_performance.length > 0 && (
          <div className="category-performance">
            <h2>📚 Category Performance</h2>
            <div className="category-grid">
              {dashboardData.category_performance.map((category) => (
                <div key={category.category} className="category-card">
                  <h3>{category.category}</h3>
                  <div className="category-stats">
                    <div className="category-stat">
                      <span className="stat-label">Questions</span>
                      <span className="stat-value">{category.total_questions}</span>
                    </div>
                    <div className="category-stat">
                      <span className="stat-label">Correct</span>
                      <span className="stat-value">{category.correct_answers}</span>
                    </div>
                    <div className="category-stat">
                      <span className="stat-label">Accuracy</span>
                      <span className={`stat-value ${getScoreColor(category.accuracy_percentage)}`}>
                        {parseFloat(category.accuracy_percentage).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="category-progress">
                    <div 
                      className="progress-bar"
                      style={{ width: `${category.accuracy_percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;