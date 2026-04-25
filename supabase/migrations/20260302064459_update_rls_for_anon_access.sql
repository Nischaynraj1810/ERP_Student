/*
  # Update RLS Policies for Anonymous Access

  1. Changes
    - Update policies to allow anonymous (unauthenticated) access
    - This is needed for registration and public operations
  
  2. Security
    - Registration requires no authentication
    - Students table allows anonymous inserts for student creation
*/

DROP POLICY IF EXISTS "Anyone can register" ON users;
DROP POLICY IF EXISTS "Users can view all users" ON users;
DROP POLICY IF EXISTS "Admins can insert students" ON students;
DROP POLICY IF EXISTS "Anyone can view students" ON students;

CREATE POLICY "Public registration allowed"
  ON users FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "All users can view users"
  ON users FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Students table insert allowed"
  ON students FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Students table select allowed"
  ON students FOR SELECT
  TO anon, authenticated
  USING (true);