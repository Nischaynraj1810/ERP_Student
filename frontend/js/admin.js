const API_URL = 'http://localhost:3000/api';
let authToken = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user'));

if (!authToken || !currentUser || currentUser.role !== 'admin') {
  window.location.href = '/login.html';
}

document.getElementById('userName').textContent = currentUser.name;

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
    const response = await fetch(`${API_URL}/dashboard/admin`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (data.success) {
      document.getElementById('totalStudents').textContent = data.stats.totalStudents;
      document.getElementById('totalFaculty').textContent = data.stats.totalFaculty;
      document.getElementById('totalUsers').textContent = data.stats.totalUsers;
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
      if (data.students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No students found</td></tr>';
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
          <td>
            <button class="btn btn-small" onclick="editStudent('${student.id}')">Edit</button>
            <button class="btn btn-small btn-danger" onclick="deleteStudent('${student.id}')">Delete</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (error) {
    console.error('Error loading students:', error);
  }
}

function openAddStudentModal() {
  document.getElementById('addStudentModal').classList.add('active');
}

function closeAddStudentModal() {
  document.getElementById('addStudentModal').classList.remove('active');
  document.getElementById('addStudentForm').reset();
}

document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const studentData = {
    name: document.getElementById('studentName').value,
    email: document.getElementById('studentEmail').value,
    password: document.getElementById('studentPassword').value,
    regNo: document.getElementById('studentRegNo').value,
    department: document.getElementById('studentDepartment').value,
    year: document.getElementById('studentYear').value,
    cgpa: document.getElementById('studentCGPA').value
  };

  try {
    const response = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(studentData)
    });

    const data = await response.json();

    if (data.success) {
      showAlert('Student added successfully!', 'success');
      closeAddStudentModal();
      loadStudents();
      loadStats();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (error) {
    showAlert('Error adding student', 'error');
    console.error('Error:', error);
  }
});

function openEditStudentModal() {
  document.getElementById('editStudentModal').classList.add('active');
}

function closeEditStudentModal() {
  document.getElementById('editStudentModal').classList.remove('active');
  document.getElementById('editStudentForm').reset();
}

async function editStudent(id) {
  try {
    const response = await fetch(`${API_URL}/students/${id}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (data.success) {
      document.getElementById('editStudentId').value = data.student.id;
      document.getElementById('editStudentName').value = data.student.name;
      document.getElementById('editStudentDepartment').value = data.student.department;
      document.getElementById('editStudentYear').value = data.student.year;
      document.getElementById('editStudentCGPA').value = data.student.cgpa;
      openEditStudentModal();
    }
  } catch (error) {
    console.error('Error fetching student:', error);
  }
}

document.getElementById('editStudentForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = document.getElementById('editStudentId').value;
  const updateData = {
    name: document.getElementById('editStudentName').value,
    department: document.getElementById('editStudentDepartment').value,
    year: document.getElementById('editStudentYear').value,
    cgpa: document.getElementById('editStudentCGPA').value
  };

  try {
    const response = await fetch(`${API_URL}/students/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(updateData)
    });

    const data = await response.json();

    if (data.success) {
      showAlert('Student updated successfully!', 'success');
      closeEditStudentModal();
      loadStudents();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (error) {
    showAlert('Error updating student', 'error');
    console.error('Error:', error);
  }
});

async function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/students/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (data.success) {
      showAlert('Student deleted successfully!', 'success');
      loadStudents();
      loadStats();
    } else {
      showAlert(data.message, 'error');
    }
  } catch (error) {
    showAlert('Error deleting student', 'error');
    console.error('Error:', error);
  }
}

loadStats();
loadStudents();
