const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5006;

// Middleware
app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'smartskill_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to database:', err);
  } else {
    console.log('Connected to PostgreSQL database');
    release();
  }
});

// ==================== STUDENT APIs ====================

// Get all students
app.get('/api/students', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching students',
      error: error.message
    });
  }
});

// Create a new student (for demo purposes)
app.post('/api/students', async (req, res) => {
  try {
    const { name, email, student_id } = req.body;
    
    if (!name || !email || !student_id) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and student_id are required'
      });
    }

    const result = await pool.query(
      'INSERT INTO students (name, email, student_id) VALUES ($1, $2, $3) RETURNING *',
      [name, email, student_id]
    );

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating student',
      error: error.message
    });
  }
});

// ==================== APTITUDE QUESTIONS APIs ====================

// Get random aptitude questions for test
app.get('/api/questions/aptitude', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const difficulty = req.query.difficulty || null;
    
    let query = 'SELECT * FROM aptitude_questions';
    let params = [];
    
    if (difficulty) {
      query += ' WHERE difficulty_level = $1';
      params.push(difficulty);
    }
    
    query += ' ORDER BY RANDOM() LIMIT $' + (params.length + 1);
    params.push(limit);

    const result = await pool.query(query, params);
    
    res.json({
      success: true,
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching questions',
      error: error.message
    });
  }
});

// Get all questions (for admin)
app.get('/api/questions/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM aptitude_questions ORDER BY created_at DESC');
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching all questions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching questions',
      error: error.message
    });
  }
});

// ==================== TEST SESSION APIs ====================

// Start a new test session
app.post('/api/test/start', async (req, res) => {
  try {
    const { student_id, test_type = 'aptitude', total_questions = 10, time_limit = 1800 } = req.body;
    
    if (!student_id) {
      return res.status(400).json({
        success: false,
        message: 'Student ID is required'
      });
    }

    // Check if student exists
    const studentCheck = await pool.query('SELECT id FROM students WHERE id = $1', [student_id]);
    if (studentCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const result = await pool.query(
      'INSERT INTO test_sessions (student_id, test_type, total_questions, time_limit) VALUES ($1, $2, $3, $4) RETURNING *',
      [student_id, test_type, total_questions, time_limit]
    );

    res.status(201).json({
      success: true,
      message: 'Test session started',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error starting test session:', error);
    res.status(500).json({
      success: false,
      message: 'Error starting test session',
      error: error.message
    });
  }
});

// Submit answer for a question
app.post('/api/test/answer', async (req, res) => {
  try {
    const { session_id, question_id, selected_answer, time_spent = 0 } = req.body;
    
    if (!session_id || !question_id || !selected_answer) {
      return res.status(400).json({
        success: false,
        message: 'Session ID, question ID, and selected answer are required'
      });
    }

    // Get the correct answer
    const questionResult = await pool.query(
      'SELECT correct_answer FROM aptitude_questions WHERE id = $1',
      [question_id]
    );

    if (questionResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    const correct_answer = questionResult.rows[0].correct_answer;
    const is_correct = selected_answer.toUpperCase() === correct_answer;

    // Check if answer already exists for this session and question
    const existingAnswer = await pool.query(
      'SELECT id FROM student_answers WHERE session_id = $1 AND question_id = $2',
      [session_id, question_id]
    );

    let result;
    if (existingAnswer.rows.length > 0) {
      // Update existing answer
      result = await pool.query(
        'UPDATE student_answers SET selected_answer = $1, is_correct = $2, time_spent = $3, answered_at = CURRENT_TIMESTAMP WHERE session_id = $4 AND question_id = $5 RETURNING *',
        [selected_answer.toUpperCase(), is_correct, time_spent, session_id, question_id]
      );
    } else {
      // Insert new answer
      result = await pool.query(
        'INSERT INTO student_answers (session_id, question_id, selected_answer, is_correct, time_spent) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [session_id, question_id, selected_answer.toUpperCase(), is_correct, time_spent]
      );
    }

    res.json({
      success: true,
      message: 'Answer submitted successfully',
      data: {
        ...result.rows[0],
        is_correct: is_correct
      }
    });
  } catch (error) {
    console.error('Error submitting answer:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting answer',
      error: error.message
    });
  }
});

// End test session and calculate results
app.post('/api/test/submit', async (req, res) => {
  try {
    const { session_id } = req.body;
    
    if (!session_id) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required'
      });
    }

    // Get session details
    const sessionResult = await pool.query(
      'SELECT * FROM test_sessions WHERE id = $1',
      [session_id]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Test session not found'
      });
    }

    const session = sessionResult.rows[0];

    // Calculate results
    const answersResult = await pool.query(
      'SELECT COUNT(*) as total_answered, COUNT(CASE WHEN is_correct = true THEN 1 END) as correct_answers, SUM(time_spent) as total_time FROM student_answers WHERE session_id = $1',
      [session_id]
    );

    const stats = answersResult.rows[0];
    const total_answered = parseInt(stats.total_answered) || 0;
    const correct_answers = parseInt(stats.correct_answers) || 0;
    const wrong_answers = total_answered - correct_answers;
    const unanswered = session.total_questions - total_answered;
    const total_score = correct_answers;
    const percentage = session.total_questions > 0 ? (correct_answers / session.total_questions) * 100 : 0;
    const time_taken = parseInt(stats.total_time) || 0;

    // Update test session
    await pool.query(
      'UPDATE test_sessions SET status = $1, end_time = CURRENT_TIMESTAMP, total_score = $2 WHERE id = $3',
      ['completed', total_score, session_id]
    );

    // Insert test results
    const resultInsert = await pool.query(
      'INSERT INTO test_results (session_id, student_id, total_questions, correct_answers, wrong_answers, unanswered, total_score, percentage, time_taken) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [session_id, session.student_id, session.total_questions, correct_answers, wrong_answers, unanswered, total_score, percentage, time_taken]
    );

    res.json({
      success: true,
      message: 'Test submitted successfully',
      data: {
        session_id: session_id,
        total_questions: session.total_questions,
        correct_answers: correct_answers,
        wrong_answers: wrong_answers,
        unanswered: unanswered,
        total_score: total_score,
        percentage: percentage.toFixed(2),
        time_taken: time_taken,
        result_id: resultInsert.rows[0].id
      }
    });
  } catch (error) {
    console.error('Error submitting test:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting test',
      error: error.message
    });
  }
});

// ==================== RESULTS & DASHBOARD APIs ====================

// Get student's test history
app.get('/api/results/student/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;
    
    const result = await pool.query(`
      SELECT 
        tr.*,
        ts.test_type,
        ts.start_time,
        ts.end_time,
        s.name as student_name,
        s.student_id as student_code
      FROM test_results tr
      JOIN test_sessions ts ON tr.session_id = ts.id
      JOIN students s ON tr.student_id = s.id
      WHERE tr.student_id = $1
      ORDER BY tr.completed_at DESC
    `, [student_id]);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching student results:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching student results',
      error: error.message
    });
  }
});

// Get detailed result for a specific test
app.get('/api/results/detail/:result_id', async (req, res) => {
  try {
    const { result_id } = req.params;
    
    // Get basic result info
    const resultQuery = await pool.query(`
      SELECT 
        tr.*,
        ts.test_type,
        ts.start_time,
        ts.end_time,
        s.name as student_name,
        s.student_id as student_code
      FROM test_results tr
      JOIN test_sessions ts ON tr.session_id = ts.id
      JOIN students s ON tr.student_id = s.id
      WHERE tr.id = $1
    `, [result_id]);

    if (resultQuery.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    const result = resultQuery.rows[0];

    // Get question-wise breakdown
    const questionsQuery = await pool.query(`
      SELECT 
        aq.question,
        aq.option_a,
        aq.option_b,
        aq.option_c,
        aq.option_d,
        aq.correct_answer,
        sa.selected_answer,
        sa.is_correct,
        sa.time_spent,
        aq.difficulty_level,
        aq.category
      FROM student_answers sa
      JOIN aptitude_questions aq ON sa.question_id = aq.id
      WHERE sa.session_id = $1
      ORDER BY sa.answered_at
    `, [result.session_id]);

    res.json({
      success: true,
      data: {
        result: result,
        questions: questionsQuery.rows
      }
    });
  } catch (error) {
    console.error('Error fetching detailed result:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching detailed result',
      error: error.message
    });
  }
});

// Get dashboard statistics for a student
app.get('/api/dashboard/student/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;
    
    // Get basic stats
    const statsQuery = await pool.query(`
      SELECT 
        COUNT(*) as total_tests,
        AVG(percentage) as avg_percentage,
        MAX(percentage) as best_score,
        SUM(time_taken) as total_time_spent
      FROM test_results 
      WHERE student_id = $1
    `, [student_id]);

    // Get recent tests
    const recentTestsQuery = await pool.query(`
      SELECT 
        tr.percentage,
        tr.completed_at,
        ts.test_type,
        tr.total_questions,
        tr.correct_answers
      FROM test_results tr
      JOIN test_sessions ts ON tr.session_id = ts.id
      WHERE tr.student_id = $1
      ORDER BY tr.completed_at DESC
      LIMIT 5
    `, [student_id]);

    // Get category-wise performance
    const categoryQuery = await pool.query(`
      SELECT 
        aq.category,
        COUNT(*) as total_questions,
        COUNT(CASE WHEN sa.is_correct = true THEN 1 END) as correct_answers,
        ROUND(
          (COUNT(CASE WHEN sa.is_correct = true THEN 1 END) * 100.0 / COUNT(*)), 2
        ) as accuracy_percentage
      FROM student_answers sa
      JOIN aptitude_questions aq ON sa.question_id = aq.id
      JOIN test_sessions ts ON sa.session_id = ts.id
      WHERE ts.student_id = $1
      GROUP BY aq.category
      ORDER BY accuracy_percentage DESC
    `, [student_id]);

    const stats = statsQuery.rows[0];
    
    res.json({
      success: true,
      data: {
        overview: {
          total_tests: parseInt(stats.total_tests) || 0,
          average_score: parseFloat(stats.avg_percentage || 0).toFixed(2),
          best_score: parseFloat(stats.best_score || 0).toFixed(2),
          total_time_spent: parseInt(stats.total_time_spent) || 0
        },
        recent_tests: recentTestsQuery.rows,
        category_performance: categoryQuery.rows
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'SmartSkill API is running',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});