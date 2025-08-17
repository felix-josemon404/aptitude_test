// components/AptitudeTest.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { startTestSession, submitAnswer, submitTest, getAptitudeQuestions } from '../services/api.js';

const AptitudeTest = ({ studentId }) => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [sessionId, setSessionId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    initializeTest();
  }, []);

  // Timer effect
  useEffect(() => {
    if (testStarted && timeLeft > 0 && !showResult) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSubmitTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [testStarted, timeLeft, showResult]);

  const initializeTest = async () => {
    try {
      setLoading(true);
      
      // Get questions
      const questionsResponse = await getAptitudeQuestions(10);
      if (questionsResponse.success) {
        setQuestions(questionsResponse.data);
      }

      // Start test session
      console.log("Using studentId:", studentId);
      const sessionResponse = await startTestSession(studentId, 'aptitude', 10, 1800);
      if (sessionResponse.success) {
        setSessionId(sessionResponse.data.id);
        setTestStarted(true);
      }
    } catch (error) {
      console.error('Error initializing test:', error);
      alert('Error starting test. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = async (questionId, answer) => {
    const updatedAnswers = {
      ...selectedAnswers,
      [questionId]: answer
    };
    setSelectedAnswers(updatedAnswers);

    // Submit answer to backend
    try {
      await submitAnswer(sessionId, questionId, answer, 30); // assuming 30 seconds per question
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitTest = async () => {
    if (submitting) return;
    
    setSubmitting(true);
    try {
      const result = await submitTest(sessionId);
      if (result.success) {
        setTestResult(result.data);
        setShowResult(true);
      }
    } catch (error) {
      console.error('Error submitting test:', error);
      alert('Error submitting test. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return ((currentQuestionIndex + 1) / questions.length) * 100;
  };

  if (loading) {
    return (
      <div className="test-loading">
        <div className="loading-spinner"></div>
        <p>Preparing your test...</p>
      </div>
    );
  }

  if (showResult) {
    return (
      <div className="test-result">
        <div className="result-container">
          <h2>🎉 Test Completed!</h2>
          <div className="result-stats">
            <div className="stat-item">
              <span className="stat-label">Score</span>
              <span className="stat-value">{testResult.correct_answers}/{testResult.total_questions}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Percentage</span>
              <span className="stat-value">{testResult.percentage}%</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Time Taken</span>
              <span className="stat-value">{formatTime(testResult.time_taken)}</span>
            </div>
          </div>
          
          <div className="result-breakdown">
            <div className="breakdown-item correct">
              <span className="breakdown-label">Correct Answers</span>
              <span className="breakdown-value">{testResult.correct_answers}</span>
            </div>
            <div className="breakdown-item wrong">
              <span className="breakdown-label">Wrong Answers</span>
              <span className="breakdown-value">{testResult.wrong_answers}</span>
            </div>
            <div className="breakdown-item unanswered">
              <span className="breakdown-label">Unanswered</span>
              <span className="breakdown-value">{testResult.unanswered}</span>
            </div>
          </div>

          <div className="result-actions">
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              View Dashboard
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/')}>
              Take Another Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="test-error">
        <p>No questions available. Please try again later.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go Back
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="aptitude-test">
      <div className="test-header">
        <div className="test-info">
          <h2>Aptitude Test</h2>
          <div className="test-stats">
            <span className="question-counter">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="time-remaining">
              ⏱️ {formatTime(timeLeft)}
            </span>
          </div>
        </div>
        
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${getProgressPercentage()}%` }}
          ></div>
        </div>
      </div>

      <div className="test-content">
        <div className="question-container">
          <div className="question-text">
            <h3>{currentQuestion.question}</h3>
          </div>
          
          <div className="options-container">
            {['A', 'B', 'C', 'D'].map((option) => (
              <div
                key={option}
                className={`option ${selectedAnswers[currentQuestion.id] === option ? 'selected' : ''}`}
                onClick={() => handleAnswerSelect(currentQuestion.id, option)}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestion.id}`}
                  value={option}
                  checked={selectedAnswers[currentQuestion.id] === option}
                  onChange={() => {}}
                />
                <label>
                  <span className="option-letter">{option}.</span>
                  <span className="option-text">
                    {currentQuestion[`option_${option.toLowerCase()}`]}
                  </span>
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="question-navigation">
          <div className="nav-left">
            <button
              className="btn btn-secondary"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              ← Previous
            </button>
          </div>
          
          <div className="question-grid">
            {questions.map((_, index) => (
              <button
                key={index}
                className={`question-dot ${index === currentQuestionIndex ? 'active' : ''} ${
                  selectedAnswers[questions[index].id] ? 'answered' : ''
                }`}
                onClick={() => setCurrentQuestionIndex(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
          
          <div className="nav-right">
            {currentQuestionIndex === questions.length - 1 ? (
              <button
                className="btn btn-success"
                onClick={handleSubmitTest}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Test'}
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={handleNextQuestion}
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AptitudeTest;