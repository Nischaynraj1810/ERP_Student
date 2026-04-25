const API_URL = 'http://localhost:3000/api';
let authToken = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user'));

if (!authToken || !currentUser || currentUser.role !== 'faculty') {
  window.location.href = '/login.html';
}

document.getElementById('userName').textContent = currentUser.name;

const today = new Date().toISOString().split('T')[0];
document.getElementById('attendanceDate').value = today;

function showAlert(message, type = 'success') {
  const alertBox = document.getElementById('alertBox');
  alertBox.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
  setTimeout(() => {
    alertBox.innerHTML = '';
  }, 5000);
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

async function loadStats() {
  try {
    const response = await fetch(`${API_URL}/dashboard/faculty`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (data.success) {
      document.getElementById('totalStudents').textContent = data.stats.totalStudents;
      document.getElementById('attendanceMarked').textContent = data.stats.attendanceMarked;
      document.getElementById('resultsEntered').textContent = data.stats.resultsEntered;
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

async function loadStudents() {
  try {
    const response = await fetch(`${API_URL}/students`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (data.success) {
      const tbody = document.getElementById('studentsTableBody');
      const selectStudent = document.getElementById('selectStudent');
      const marksStudent = document.getElementById('marksStudent');

      if (data.students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No students found</td></tr>';
        return;
      }

      tbody.innerHTML = data.students.map(student => `
        <tr>
          <td>${student.reg_no}</td>
          <td>${student.name}</td>
          <td>${student.department}</td>
          <td>${student.year}</td>
          <td>${student.cgpa}</td>
          <td>${student.attendance_percentage}%</td>
        </tr>
      `).join('');

      const studentOptions = data.students.map(student =>
        `<option value="${student.id}">${student.name} (${student.reg_no})</option>`
      ).join('');

      selectStudent.innerHTML = '<option value="">Choose a student...</option>' + studentOptions;
      marksStudent.innerHTML = '<option value="">Choose a student...</option>' + studentOptions;
    }
  } catch (error) {
    console.error('Error loading students:', error);
  }
}

document.getElementById('attendanceForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const attendanceData = {
    studentId: document.getElementById('selectStudent').value,
    date: document.getElementById('attendanceDate').value,
    status: document.querySelector('input[name="status"]:checked').value
  };

  try {
    const response = await fetch(`${API_URL}/attendance/mark`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(attendanceData)
    });

    const data = await response.json();

    if (data.success) {
      showAlert('Attendance marked successfully!', 'success');
      document.getElementById('attendanceForm').reset();
      document.getElementById('attendanceDate').value = today;
      loadStudents();
      loadStats();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (error) {
    showAlert('Error marking attendance', 'error');
    console.error('Error:', error);
  }
});

document.getElementById('marksForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const resultData = {
    studentId: document.getElementById('marksStudent').value,
    subject: document.getElementById('subject').value,
    marks: document.getElementById('marks').value
  };

  try {
    const response = await fetch(`${API_URL}/results`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(resultData)
    });

    const data = await response.json();

    if (data.success) {
      showAlert(`Marks entered successfully! Grade: ${data.result.grade}`, 'success');
      document.getElementById('marksForm').reset();
      loadStats();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (error) {
    showAlert('Error entering marks', 'error');
    console.error('Error:', error);
  }
});

loadStats();
loadStudents();
