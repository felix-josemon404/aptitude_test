// src/components/CategorySelection.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './CategorySelection.css';

const CategorySelection = () => {
  const navigate = useNavigate();

  const handleCategorySelect = (category) => {
    if (category === 'aptitude') {
      navigate('/aptitude');
    } else if (category === 'programming') {
      navigate('/programming');
    } else if (category === 'dashboard') {
      navigate('/dashboard');
    }
  };

  return (
    <div className="category-selection">
      <h1>Choose Your Category</h1>
      <p className="subtitle">Select what you'd like to practice today</p>

      <div className="button-container">
        <button 
          className="btn btn-primary" 
          onClick={() => handleCategorySelect('aptitude')}
        >
          <div className="btn-icon">🧠</div>
          <div className="btn-content">
            <h3>Aptitude Test</h3>
            <p>Practice logical reasoning, mathematics, and problem-solving</p>
          </div>
        </button>

        <button 
          className="btn btn-secondary" 
          onClick={() => handleCategorySelect('programming')}
        >
          <div className="btn-icon">💻</div>
          <div className="btn-content">
            <h3>Programming Test</h3>
            <p>Code challenges and algorithm problems</p>
            <span className="coming-soon-badge">Coming Soon</span>
          </div>
        </button>

        <button 
          className="btn btn-success" 
          onClick={() => handleCategorySelect('dashboard')}
        >
          <div className="btn-icon">📊</div>
          <div className="btn-content">
            <h3>Dashboard</h3>
            <p>View your performance and test history</p>
          </div>
        </button>
      </div>

      <div className="features">
        <div className="feature">
          <span className="feature-icon">⏱️</span>
          <span>Timed Tests</span>
        </div>
        <div className="feature">
          <span className="feature-icon">📈</span>
          <span>Performance Tracking</span>
        </div>
        <div className="feature">
          <span className="feature-icon">🎯</span>
          <span>Instant Results</span>
        </div>
      </div>
    </div>
  );
};

export default CategorySelection;
