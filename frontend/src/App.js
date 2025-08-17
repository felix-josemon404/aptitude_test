// App.js
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import CategorySelection from './components/CategorySelection.js';
import AptitudeTest from './components/AptitudeTest.js';
import Dashboard from './components/Dashboard.js';
import Navbar from './components/Navbar.js';
import './App.css';

function App() {
  const [currentStudent, setCurrentStudent] = useState({
    id: 1, // For demo purposes, using student ID 1
    name: 'John Doe',
    student_id: 'STU001'
  });

  return (
    <Router>
      <div className="App">
        <Navbar student={currentStudent} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<CategorySelection />} />
            <Route path="/aptitude" element={<AptitudeTest studentId={currentStudent.id} />} />
            <Route path="/programming" element={<div className="coming-soon">Programming tests coming soon!</div>} />
            <Route path="/dashboard" element={<Dashboard studentId={currentStudent.id} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;