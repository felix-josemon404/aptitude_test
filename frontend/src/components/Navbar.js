// src/components/Navbar.js
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ student }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/aptitude', label: 'Aptitude', icon: '🧠' },
    { path: '/programming', label: 'Programming', icon: '💻' },
    { path: '/dashboard', label: 'Dashboard', icon: '📊' }
  ];

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <h2>🎓 SmartSkill</h2>
        </div>

        <div className="nav-links">
          {navItems.map((item) => (
            <button
              key={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="nav-user">
          <div className="user-info">
            <span className="user-name">{student?.name || 'Guest'}</span>
            <span className="user-id">{student?.student_id || 'STU000'}</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
