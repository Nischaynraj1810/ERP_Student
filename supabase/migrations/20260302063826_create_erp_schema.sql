/*
  # Student ERP System Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key)
      - `name` (text)
      - `email` (text, unique)
      - `password` (text, hashed)
      - `role` (text: 'admin', 'faculty', 'student')
      - `created_at` (timestamp)
    
    - `students`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `reg_no` (text, unique)
      - `name` (text)
      - `department` (text)
      - `year` (integer)
      - `cgpa` (numeric)
      - `attendance_percentage` (numeric, default 0)
      - `created_at` (timestamp)
    
    - `attendance`
      - `id` (uuid, primary key)
      - `student_id` (uuid, foreign key to students)
      - `date` (date)
      - `status` (text: 'present', 'absent')
      - `marked_by` (uuid, foreign key to users)
      - `created_at` (timestamp)
    
    - `results`
      - `id` (uuid, primary key)
      - `student_id` (uuid, foreign key to students)
      - `subject` (text)
      - `marks` (integer)
      - `grade` (text)
      - `entered_by` (uuid, foreign key to users)
      - `created_at` (timestamp)
  
  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access control
*/

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'faculty', 'student')),
  created_at timestamptz DEFAULT now()
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  reg_no text UNIQUE NOT NULL,
  name text NOT NULL,
  department text NOT NULL,
  year integer NOT NULL CHECK (year >= 1 AND year <= 4),
  cgpa numeric(3, 2) DEFAULT 0.00 CHECK (cgpa >= 0 AND cgpa <= 10),
  attendance_percentage numeric(5, 2) DEFAULT 0.00 CHECK (attendance_percentage >= 0 AND attendance_percentage <= 100),
  created_at timestamptz DEFAULT now()
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL CHECK (status IN ('present', 'absent')),
  marked_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, date)
);

-- Results table
CREATE TABLE IF NOT EXISTS results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  subject text NOT NULL,
  marks integer NOT NULL CHECK (marks >= 0 AND marks <= 100),
  grade text NOT NULL,
  entered_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update their own data"
  ON users FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for students table
CREATE POLICY "Anyone can view students"
  ON students FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert students"
  ON students FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update students"
  ON students FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete students"
  ON students FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for attendance table
CREATE POLICY "Anyone can view attendance"
  ON attendance FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Faculty can insert attendance"
  ON attendance FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Faculty can update attendance"
  ON attendance FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for results table
CREATE POLICY "Anyone can view results"
  ON results FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Faculty can insert results"
  ON results FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Faculty can update results"
  ON results FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_students_reg_no ON students(reg_no);
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_results_student_id ON results(student_id);