const API_URL = 'http://localhost:3000/api';
let authToken = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user'));

if (!authToken || !currentUser || currentUser.role !== 'student') {
  window.location.href = '/login.html';
}

document.getElementById('userName').textContent = currentUser.name;

let attendanceChart = null;
let performanceChart = null;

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

async function loadStudentData() {
  try {
    const response = await fetch(`${API_URL}/dashboard/student`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (data.success) {
      const stats = data.stats;

      document.getElementById('cgpa').textContent = stats.cgpa;
      document.getElementById('attendance').textContent = stats.attendancePercentage + '%';
      document.getElementById('avgMarks').textContent = stats.averageMarks;

      document.getElementById('regNo').textContent = stats.regNo;
      document.getElementById('department').textContent = stats.department;
      document.getElementById('year').textContent = stats.year + ' Year';
      document.getElementById('totalClasses').textContent = stats.totalClasses;
      document.getElementById('presentCount').textContent = stats.presentCount;

      if (parseFloat(stats.attendancePercentage) < 75) {
        document.getElementById('attendanceWarning').style.display = 'block';
      }

      createAttendanceChart(stats.presentCount, stats.totalClasses - stats.presentCount);
    }
  } catch (error) {
    console.error('Error loading student data:', error);
  }
}

async function loadAttendance() {
  try {
    const response = await fetch(`${API_URL}/attendance/my`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (data.success) {
      const attendance = data.attendance;
      createAttendanceChart(attendance.presentCount, attendance.absentCount);
    }
  } catch (error) {
    console.error('Error loading attendance:', error);
  }
}

async function loadResults() {
  try {
    const response = await fetch(`${API_URL}/results/my`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (data.success) {
      const tbody = document.getElementById('resultsTableBody');

      if (data.results.records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align: center;">No results found</td></tr>';
        return;
      }

      tbody.innerHTML = data.results.records.map(result => {
        let badgeClass = 'badge-success';
        if (result.grade === 'Fail') badgeClass = 'badge-danger';
        else if (result.grade === 'C') badgeClass = 'badge-warning';
        else if (result.grade === 'B') badgeClass = 'badge-info';

        return `
          <tr>
            <td>${result.subject}</td>
            <td>${result.marks}</td>
            <td><span class="badge ${badgeClass}">${result.grade}</span></td>
          </tr>
        `;
      }).join('');

      createPerformanceChart(data.results.records);
    }
  } catch (error) {
    console.error('Error loading results:', error);
  }
}

function createAttendanceChart(present, absent) {
  const ctx = document.getElementById('attendanceChart');

  if (attendanceChart) {
    attendanceChart.destroy();
  }

  attendanceChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Present', 'Absent'],
      datasets: [{
        data: [present, absent],
        backgroundColor: ['#28a745', '#dc3545'],
        borderWidth: 2,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        },
        title: {
          display: true,
          text: 'Attendance Distribution'
        }
      }
    }
  });
}

function createPerformanceChart(results) {
  const ctx = document.getElementById('performanceChart');

  if (performanceChart) {
    performanceChart.destroy();
  }

  const subjects = results.map(r => r.subject);
  const marks = results.map(r => r.marks);

  performanceChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: subjects,
      datasets: [{
        label: 'Marks',
        data: marks,
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      },
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: true,
          text: 'Subject-wise Performance'
        }
      }
    }
  });
}

loadStudentData();
loadAttendance();
loadResults();
