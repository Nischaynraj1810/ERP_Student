/*
  # Fix User Registration Policy

  1. Changes
    - Drop the restrictive insert policy for users
    - Create a new policy that allows public registration
    - This enables user registration without authentication
  
  2. Security
    - Registration is a public operation
    - Other operations (update, delete) remain protected
*/

DROP POLICY IF EXISTS "Admins can insert users" ON users;

CREATE POLICY "Anyone can register"
  ON users FOR INSERT
  WITH CHECK (true);