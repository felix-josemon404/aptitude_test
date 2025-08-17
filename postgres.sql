-- SmartSkill Database Schema
-- Create database first: CREATE DATABASE smartskill_db;

-- Students table
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Aptitude questions table
CREATE TABLE aptitude_questions (
    id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_answer CHAR(1) CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
    difficulty_level VARCHAR(20) DEFAULT 'medium' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    category VARCHAR(50) DEFAULT 'general',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Test sessions table
CREATE TABLE test_sessions (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    test_type VARCHAR(20) DEFAULT 'aptitude',
    total_questions INTEGER NOT NULL,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    time_limit INTEGER DEFAULT 1800, -- 30 minutes in seconds
    status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
    total_score INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student answers table
CREATE TABLE student_answers (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES test_sessions(id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES aptitude_questions(id),
    selected_answer CHAR(1),
    is_correct BOOLEAN DEFAULT FALSE,
    time_spent INTEGER DEFAULT 0, -- in seconds
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Test results summary table
CREATE TABLE test_results (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES test_sessions(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER DEFAULT 0,
    wrong_answers INTEGER DEFAULT 0,
    unanswered INTEGER DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    percentage DECIMAL(5,2) DEFAULT 0.00,
    time_taken INTEGER DEFAULT 0, -- in seconds
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
-- Sample students
INSERT INTO students (name, email, student_id) VALUES
('John Doe', 'john.doe@example.com', 'STU001'),
('Jane Smith', 'jane.smith@example.com', 'STU002'),
('Alice Johnson', 'alice.johnson@example.com', 'STU003');

-- Sample aptitude questions
INSERT INTO aptitude_questions (question, option_a, option_b, option_c, option_d, correct_answer, difficulty_level, category) VALUES
('What is 15 + 27?', '40', '41', '42', '43', 'C', 'easy', 'mathematics'),
('If a train travels 120 km in 2 hours, what is its speed?', '50 km/h', '60 km/h', '70 km/h', '80 km/h', 'B', 'medium', 'mathematics'),
('What is the next number in the series: 2, 4, 8, 16, ?', '24', '28', '32', '30', 'C', 'medium', 'logical_reasoning'),
('Which of the following is a prime number?', '15', '21', '23', '25', 'C', 'medium', 'mathematics'),
('Complete the series: A, C, E, G, ?', 'H', 'I', 'J', 'K', 'B', 'easy', 'logical_reasoning'),
('If P + Q = 12 and P - Q = 4, what is P?', '6', '7', '8', '9', 'C', 'medium', 'mathematics'),
('What is 25% of 80?', '15', '20', '25', '30', 'B', 'easy', 'mathematics'),
('A rectangle has length 10 cm and width 6 cm. What is its area?', '50 sq cm', '60 sq cm', '70 sq cm', '80 sq cm', 'B', 'easy', 'mathematics'),
('What comes next: 3, 6, 12, 24, ?', '36', '48', '40', '50', 'B', 'medium', 'logical_reasoning'),
('If today is Wednesday, what day will it be after 100 days?', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'B', 'hard', 'logical_reasoning');

-- Create indexes for better performance
CREATE INDEX idx_student_email ON students(email);
CREATE INDEX idx_session_student ON test_sessions(student_id);
CREATE INDEX idx_answers_session ON student_answers(session_id);
CREATE INDEX idx_results_student ON test_results(student_id);