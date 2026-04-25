const API_URL = 'http://localhost:3000/api';

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const showLoginBtn = document.getElementById('showLoginBtn');
const showRegisterBtn = document.getElementById('showRegisterBtn');
const regRole = document.getElementById('regRole');
const studentFields = document.getElementById('studentFields');
const regNo = document.getElementById('regNo');
const regDepartment = document.getElementById('regDepartment');
const regYear = document.getElementById('regYear');

function showAlert(message, type = 'error') {
  const alertBox = document.getElementById('alertBox');
  alertBox.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
  setTimeout(() => {
    alertBox.innerHTML = '';
  }, 5000);
}

function toggleAuthMode(mode) {
  if (mode === 'login') {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    showLoginBtn.classList.add('active');
    showRegisterBtn.classList.remove('active');
  } else {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    showLoginBtn.classList.remove('active');
    showRegisterBtn.classList.add('active');
  }
}

function toggleStudentFields() {
  const isStudent = regRole.value === 'student';
  studentFields.classList.toggle('hidden', !isStudent);
  regNo.required = isStudent;
  regDepartment.required = isStudent;
  regYear.required = isStudent;
}

showLoginBtn.addEventListener('click', () => toggleAuthMode('login'));
showRegisterBtn.addEventListener('click', () => toggleAuthMode('register'));
regRole.addEventListener('change', toggleStudentFields);

toggleStudentFields();

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'admin') {
        window.location.href = '/admin.html';
      } else if (data.user.role === 'faculty') {
        window.location.href = '/faculty.html';
      } else if (data.user.role === 'student') {
        window.location.href = '/student.html';
      }
    } else {
      showAlert(data.message);
    }
  } catch (error) {
    showAlert('Login failed. Please try again.');
    console.error('Login error:', error);
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const role = document.getElementById('regRole').value;
  const payload = {
    name: document.getElementById('regName').value,
    email: document.getElementById('regEmail').value,
    password: document.getElementById('regPassword').value,
    role
  };

  if (role === 'student') {
    payload.regNo = document.getElementById('regNo').value;
    payload.department = document.getElementById('regDepartment').value;
    payload.year = document.getElementById('regYear').value;
    const cgpaValue = document.getElementById('regCgpa').value;
    if (cgpaValue !== '') {
      payload.cgpa = cgpaValue;
    }
  }

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      showAlert('Registration successful! Redirecting...', 'success');

      setTimeout(() => {
        if (data.user.role === 'faculty') {
          window.location.href = '/faculty.html';
        } else {
          window.location.href = '/student.html';
        }
      }, 700);
    } else {
      showAlert(data.message || 'Registration failed');
    }
  } catch (error) {
    showAlert('Registration failed. Please try again.');
    console.error('Registration error:', error);
  }
});

if (localStorage.getItem('token')) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user.role === 'admin') {
    window.location.href = '/admin.html';
  } else if (user.role === 'faculty') {
    window.location.href = '/faculty.html';
  } else if (user.role === 'student') {
    window.location.href = '/student.html';
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}
