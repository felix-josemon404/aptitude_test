// src/services/api.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5006/api';

const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const getStudents = () => apiRequest('/students');
export const createStudent = (studentData) => apiRequest('/students', {
  method: 'POST',
  body: JSON.stringify(studentData),
});

export const getAptitudeQuestions = (limit = 10, difficulty = null) => {
  const params = new URLSearchParams({ limit });
  if (difficulty) params.append('difficulty', difficulty);
  return apiRequest(`/questions/aptitude?${params.toString()}`);
};

export const startTestSession = (studentId, testType = 'aptitude', totalQuestions = 10, timeLimit = 1800) => {
  return apiRequest('/test/start', {
    method: 'POST',
    body: JSON.stringify({ student_id: studentId, test_type: testType, total_questions: totalQuestions, time_limit: timeLimit }),
  });
};

export const submitAnswer = (sessionId, questionId, selectedAnswer, timeSpent = 0) => {
  return apiRequest('/test/answer', {
    method: 'POST',
    body: JSON.stringify({ session_id: sessionId, question_id: questionId, selected_answer: selectedAnswer, time_spent: timeSpent }),
  });
};

export const submitTest = (sessionId) => apiRequest('/test/submit', {
  method: 'POST',
  body: JSON.stringify({ session_id: sessionId }),
});

export const getStudentResults = (studentId) => apiRequest(`/results/student/${studentId}`);
export const getDetailedResult = (resultId) => apiRequest(`/results/detail/${resultId}`);
export const getDashboardStats = (studentId) => apiRequest(`/dashboard/student/${studentId}`);
export const healthCheck = () => apiRequest('/health');
