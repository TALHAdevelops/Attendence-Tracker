document.addEventListener('DOMContentLoaded', function() {
    const username = localStorage.getItem('username');
    if (!username) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('username-display').textContent = username;

    const attendanceMarkerLink = document.getElementById('attendance-marker-link');
    const attendanceTrackerLink = document.getElementById('attendance-tracker-link');
    const attendanceMarkerSection = document.getElementById('attendance-marker-section');
    const attendanceTrackerSection = document.getElementById('attendance-tracker-section');
    const logoutButton = document.getElementById('logout-button');

    const searchRollNoButton = document.getElementById('search-rollno-button');
    const trackRollNoButton = document.getElementById('track-rollno-button');
    const studentPopup = document.getElementById('student-popup');
    const studentInfo = document.getElementById('student-info');
    const presentButton = document.getElementById('present-button');
    const absentButton = document.getElementById('absent-button');

    // Dummy student data
    const students = {
        '101': { name: 'John Doe', course: 'Computer Science' },
        '102': { name: 'Jane Smith', course: 'Web Development' },
        '103': { name: 'Peter Jones', course: 'Data Science' },
        '104': { name: 'Mary Johnson', course: 'Machine Learning' },
        '105': { name: 'David Williams', course: 'Cybersecurity' },
        '106': { name: 'Sarah Brown', course: 'Cloud Computing' },
        '107': { name: 'Michael Davis', course: 'Software Engineering' },
        '108': { name: 'Jennifer Miller', course: 'Artificial Intelligence' },
        '109': { name: 'Robert Wilson', course: 'Blockchain' },
        '110': { name: 'Linda Moore', course: 'DevOps' },
    };

    let attendance = JSON.parse(localStorage.getItem('attendance')) || {};
    let currentRollNo = null;

    // Sidebar navigation
    attendanceMarkerLink.addEventListener('click', () => {
        attendanceMarkerSection.classList.remove('hidden');
        attendanceTrackerSection.classList.add('hidden');
    });

    attendanceTrackerLink.addEventListener('click', () => {
        attendanceTrackerSection.classList.remove('hidden');
        attendanceMarkerSection.classList.add('hidden');
    });

    // Logout
    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('username');
        window.location.href = 'login.html';
    });

    const closePopupButton = document.getElementById('close-popup');

    // Search for student to mark attendance
    searchRollNoButton.addEventListener('click', () => {
        const rollNo = document.getElementById('rollno-input').value;
        if (students[rollNo]) {
            currentRollNo = rollNo;
            const student = students[rollNo];
            studentInfo.innerHTML = `
                <p><strong>Name:</strong> ${student.name}</p>
                <p><strong>Course:</strong> ${student.course}</p>
                <p><strong>Roll No:</strong> ${rollNo}</p>
            `;
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('attendance-date').value = today;
            studentPopup.classList.remove('hidden');
            setTimeout(() => {
                studentPopup.classList.remove('opacity-0');
                studentPopup.querySelector('.transform').classList.remove('scale-95');
            }, 10);
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Student not found',
                background: '#1f2937',
                color: '#ffffff'
            });
        }
    });

    // Close popup
    closePopupButton.addEventListener('click', () => {
        closePopup();
    });

    function closePopup() {
        studentPopup.classList.add('opacity-0');
        studentPopup.querySelector('.transform').classList.add('scale-95');
        setTimeout(() => {
            studentPopup.classList.add('hidden');
        }, 300);
    }

    // Mark present
    presentButton.addEventListener('click', () => {
        markAttendance(currentRollNo, 'Present');
    });

    // Mark absent
    absentButton.addEventListener('click', () => {
        markAttendance(currentRollNo, 'Absent');
    });

    function markAttendance(rollNo, status) {
        const attendanceDate = document.getElementById('attendance-date').value;
        if (!attendanceDate) {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Please select a date.',
                background: '#1f2937',
                color: '#ffffff'
            });
            return;
        }
        const date = new Date(attendanceDate);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const formattedDate = `${day}-${month}-${year}`;

        if (!attendance[rollNo]) {
            attendance[rollNo] = {};
        }

        if (attendance[rollNo][formattedDate]) {
            Swal.fire({
                icon: 'warning',
                title: 'Oops...',
                text: 'Attendance already marked for this student on this date.',
                background: '#1f2937',
                color: '#ffffff'
            });
            return;
        }
        
        attendance[rollNo][formattedDate] = status;
        
        localStorage.setItem('attendance', JSON.stringify(attendance));
        closePopup();
        Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: `Attendance marked for Roll No: ${rollNo}`,
            background: '#1f2937',
            color: '#ffffff'
        });
    }

    trackRollNoButton.addEventListener('click', function() {
        const rollNo = document.getElementById('tracker-rollno-input').value;
        renderAttendance(rollNo);
    });

    const showAllButton = document.getElementById('show-all-button');

    showAllButton.addEventListener('click', () => {
        renderAllStudentsAttendance();
    });

    function renderAllStudentsAttendance() {
        const trackerOutput = document.getElementById('tracker-output');
        const allDates = new Set();
        for (const rollNo in attendance) {
            for (const date in attendance[rollNo]) {
                allDates.add(date);
            }
        }

        if (allDates.size === 0) {
            trackerOutput.innerHTML = '<p>No attendance records found.</p>';
            return;
        }

        const sortedDates = Array.from(allDates).sort((a, b) => new Date(a.split('-').reverse().join('-')) - new Date(b.split('-').reverse().join('-')));

        let output = `<h4 class="text-lg font-bold mb-2">All Students Attendance</h4>`;
        output += '<div id="printable-area">';
        output += '<table class="w-full text-left table-auto bg-gray-800 rounded-lg">';
        output += '<thead><tr class="bg-gray-700"><th class="px-4 py-2">Student Name</th><th class="px-4 py-2">Roll No</th>';
        sortedDates.forEach(date => {
            output += `<th class="px-4 py-2">${date}</th>`;
        });
        output += '</tr></thead>';
        output += '<tbody>';

        for (const rollNo in students) {
            const student = students[rollNo];
            output += `<tr class="border-t border-gray-700"><td class="px-4 py-2">${student.name}</td><td class="px-4 py-2">${rollNo}</td>`;
            sortedDates.forEach(date => {
                const status = attendance[rollNo] && attendance[rollNo][date] ? attendance[rollNo][date] : 'N/A';
                const statusClass = status === 'Present' ? 'text-green-400' : (status === 'Absent' ? 'text-red-400' : '');
                output += `<td class="px-4 py-2 ${statusClass}">${status}</td>`;
            });
            output += '</tr>';
        }

        output += '</tbody></table>';
        output += '</div>';

        trackerOutput.innerHTML = output;

        document.getElementById('track-rollno-button').addEventListener('click', function() {
            const rollNo = document.getElementById('tracker-rollno-input').value;
            renderAttendance(rollNo);
        });

        document.getElementById('show-all-button').addEventListener('click', () => {
            renderAllStudentsAttendance();
        });
    }

    function renderAttendance(rollNo) {
        const trackerOutput = document.getElementById('tracker-output');
        if (attendance[rollNo] && Object.keys(attendance[rollNo]).length > 0) {
            let presentCount = 0;
            let absentCount = 0;
            let output = `<h4 class="text-lg font-bold mb-2">Attendance for Roll No: ${rollNo}</h4>`;
            output += '<div id="printable-area">';
            output += '<table class="w-full text-left table-auto bg-gray-800 rounded-lg">';
            output += '<thead><tr class="bg-gray-700"><th class="px-4 py-2">Date</th><th class="px-4 py-2">Status</th><th class="px-4 py-2">Action</th></tr></thead>';
            output += '<tbody>';
            for (const date in attendance[rollNo]) {
                const status = attendance[rollNo][date];
                if (status === 'Present') {
                    presentCount++;
                } else {
                    absentCount++;
                }
                const statusClass = status === 'Present' ? 'text-green-400' : 'text-red-400';
                output += `<tr class="border-t border-gray-700"><td class="px-4 py-2">${date}</td><td class="px-4 py-2 ${statusClass}">${status}</td><td class="px-4 py-2"><button data-rollno="${rollNo}" data-date="${date}" class="delete-attendance bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-2 rounded-lg transition duration-300">Delete</button></td></tr>`;
            }
            output += '</tbody></table>';
            output += '</div>';
            output += `<div class="mt-4">
                <p class="text-green-400">Total Present: ${presentCount}</p>
                <p class="text-red-400">Total Absent: ${absentCount}</p>
            </div>`;
            trackerOutput.innerHTML = output;

            document.getElementById('track-rollno-button').addEventListener('click', function() {
                const rollNo = document.getElementById('tracker-rollno-input').value;
                renderAttendance(rollNo);
            });

            const deleteButtons = document.querySelectorAll('.delete-attendance');
            deleteButtons.forEach(button => {
                button.addEventListener('click', function() {
                    const rollNoToDelete = this.dataset.rollno;
                    const dateToDelete = this.dataset.date;
                    Swal.fire({
                        title: 'Are you sure?',
                        text: `You are about to delete the attendance for ${dateToDelete}.`,
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#3085d6',
                        cancelButtonColor: '#d33',
                        confirmButtonText: 'Yes, delete it!',
                        background: '#1f2937',
                        color: '#ffffff'
                    }).then((result) => {
                        if (result.isConfirmed) {
                            delete attendance[rollNoToDelete][dateToDelete];
                            if (Object.keys(attendance[rollNoToDelete]).length === 0) {
                                delete attendance[rollNoToDelete];
                            }
                            localStorage.setItem('attendance', JSON.stringify(attendance));
                            renderAttendance(rollNoToDelete);
                            Swal.fire({
                                icon: 'success',
                                title: 'Deleted!',
                                text: 'The attendance record has been deleted.',
                                background: '#1f2937',
                                color: '#ffffff'
                            });
                        }
                    });
                });
            });
        } else {
            trackerOutput.innerHTML = '<p>No attendance records found for this student.</p>';
        }
    }
});
