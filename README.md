# Student ERP System

A complete full-stack Student Management System with role-based authentication and comprehensive features for managing students, attendance, and results.

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- bcrypt for password hashing

### Frontend
- HTML5
- CSS3 (Modern responsive design)
- Vanilla JavaScript
- Chart.js for analytics
- Fetch API for backend integration

## Features

### Role-Based Access Control
- **Admin**: Full system access, student management
- **Faculty**: Mark attendance, enter marks
- **Student**: View attendance, results, and performance

### Modules

1. **Authentication System**
   - JWT-based authentication
   - Secure password hashing
   - Role-based authorization middleware

2. **Student Management**
   - Add/Edit/Delete students
   - View student profiles
   - Track CGPA and attendance percentage

3. **Attendance System**
   - Mark student attendance (Present/Absent)
   - Auto-calculate attendance percentage
   - Warning system for attendance below 75%
   - Formula: (Present / Total Classes) × 100

4. **Exam & Results System**
   - Enter subject-wise marks
   - Auto-grade calculation:
     - 90+ = A+
     - 75-89 = A
     - 60-74 = B
     - 50-59 = C
     - Below 50 = Fail
   - Performance charts

5. **Dashboard Features**
   - Admin: Student count, faculty count, system stats
   - Faculty: Assigned students, attendance tracking, marks entry
   - Student: Attendance percentage, marks, CGPA, performance charts

## Installation

1. Install dependencies:
```bash
npm install
```

2. Setup environment variables:
```bash
copy .env.example .env
```

3. Make sure MongoDB is running locally (default):
```bash
mongodb://127.0.0.1:27017/student_erp
```

4. Seed test data:
```bash
npm run seed
```

5. Start the server:
```bash
npm start
```

The server will run on http://localhost:3000

## Default Test Users

To create test users, you can use the registration endpoint or the database directly.

### Admin User
- Email: admin@erp.com
- Password: admin123
- Role: admin

### Faculty User
- Email: faculty@erp.com
- Password: faculty123
- Role: faculty

### Student User
- Email: student@erp.com
- Password: student123
- Role: student

## Project Structure

```
erp-system/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── studentController.js
│   │   ├── attendanceController.js
│   │   ├── resultController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── resultRoutes.js
│   │   └── dashboardRoutes.js
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   ├── faculty.js
│   │   └── student.js
│   ├── login.html
│   ├── admin.html
│   ├── faculty.html
│   └── student.html
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/profile` - Get user profile

### Students
- GET `/api/students` - Get all students
- GET `/api/students/:id` - Get student by ID
- GET `/api/students/profile` - Get student profile (for logged-in student)
- POST `/api/students` - Create student (Admin only)
- PUT `/api/students/:id` - Update student (Admin only)
- DELETE `/api/students/:id` - Delete student (Admin only)

### Attendance
- POST `/api/attendance/mark` - Mark attendance (Faculty/Admin only)
- GET `/api/attendance/all` - Get all attendance records
- GET `/api/attendance/my` - Get my attendance (Student only)
- GET `/api/attendance/:studentId` - Get student attendance

### Results
- POST `/api/results` - Enter result (Faculty/Admin only)
- GET `/api/results/all` - Get all results
- GET `/api/results/my` - Get my results (Student only)
- GET `/api/results/:studentId` - Get student results
- PUT `/api/results/:id` - Update result (Faculty/Admin only)

### Dashboard
- GET `/api/dashboard/admin` - Admin dashboard stats
- GET `/api/dashboard/faculty` - Faculty dashboard stats
- GET `/api/dashboard/student` - Student dashboard stats

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based authorization
- Protected API routes
- Input validation
- Role-based API authorization

## Database Schema

### Users Table
- id, name, email, password, role, created_at

### Students Table
- id, user_id, reg_no, name, department, year, cgpa, attendance_percentage, created_at

### Attendance Table
- id, student_id, date, status, marked_by, created_at

### Results Table
- id, student_id, subject, marks, grade, entered_by, created_at

## License

ISC
