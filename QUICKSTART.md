# Quick Start Guide

## Getting Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
copy .env.example .env
```

Make sure MongoDB is running on localhost:
`mongodb://127.0.0.1:27017/student_erp`

### 3. Seed the Database (Create Test Users)
```bash
npm run seed
```

This creates three test accounts:
- **Admin**: admin@erp.com / admin123
- **Faculty**: faculty@erp.com / faculty123
- **Student**: student@erp.com / student123

### 4. Start the Server
```bash
npm start
```

The application will be available at: **http://localhost:3000**

## Using the System

### Login
1. Open http://localhost:3000 in your browser
2. You'll see the login page
3. Use one of the test credentials above
4. You'll be redirected to the appropriate dashboard based on your role

### Admin Dashboard
Login as: **admin@erp.com** / **admin123**

**Features:**
- View total students, faculty, and users count
- Add new students (with auto-created login credentials)
- Edit student information
- Delete students
- View complete student list with CGPA and attendance

**To Add a Student:**
1. Click "Add New Student" button
2. Fill in all required fields
3. System automatically creates a login account for the student
4. Student can login using the email and password you set

### Faculty Dashboard
Login as: **faculty@erp.com** / **faculty123**

**Features:**
- View statistics (total students, attendance marked, results entered)
- Mark student attendance
- Enter exam marks for students
- View all students

**To Mark Attendance:**
1. Select a student from dropdown
2. Choose date
3. Select Present or Absent
4. Click "Mark Attendance"
5. System automatically calculates attendance percentage

**To Enter Marks:**
1. Select a student
2. Enter subject name
3. Enter marks (0-100)
4. System automatically assigns grade:
   - 90+ = A+
   - 75-89 = A
   - 60-74 = B
   - 50-59 = C
   - Below 50 = Fail

### Student Dashboard
Login as: **student@erp.com** / **student123**

**Features:**
- View CGPA, attendance percentage, and average marks
- See complete profile information
- View attendance overview with visual charts
- See all exam results with grades
- Performance chart showing subject-wise marks
- Automatic warning if attendance drops below 75%

**Dashboard Information:**
- Personal details (Reg No, Department, Year)
- Attendance statistics with pie chart
- Complete results table with grades
- Performance bar chart

## Database Collections

The system uses 4 MongoDB collections:

1. **users** - Stores user accounts (admin, faculty, student)
2. **students** - Student profile information
3. **attendance** - Daily attendance records
4. **results** - Exam marks and grades

## API Endpoints

All API endpoints are documented in the main README.md file.

Base URL: http://localhost:3000/api

## Security Features

- JWT token authentication
- Password hashing with bcrypt (10 rounds)
- Role-based access control
- Protected routes

## Troubleshooting

**Cannot login?**
- Make sure you ran `npm run seed` first
- Check that server is running on port 3000
- Clear browser cache and try again

**Database errors?**
- Ensure MongoDB service is running locally
- Verify `MONGODB_URI` in `.env`

**Server won't start?**
- Check if port 3000 is already in use
- Make sure all npm packages are installed

## Next Steps

1. Try logging in with different roles
2. Add more students as admin
3. Mark attendance as faculty
4. Enter marks as faculty
5. View your dashboard as student

Enjoy using the Student ERP System!
