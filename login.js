 document.getElementById('login-form').addEventListener('submit', function(event) {
            event.preventDefault();
            const username = event.target.username.value;
        
            if (username === 'admin@lms.com' && event.target.password.value === 'admin123') {
                localStorage.setItem('username', username);
                Swal.fire({
                    icon: 'success',
                    title: 'Welcome!',
                    text: 'Login successful. Redirecting to dashboard...',
                    background: '#1f2937',
                    color: '#ffffff',
                    timer: 1500,
                    timerProgressBar: true,
                    showConfirmButton: false
                }).then(() => {
                    window.location.href = 'index.html';
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Oops...',
                    text: 'Invalid credentials. Please try again.',
                    background: '#1f2937',
                    color: '#ffffff'
                });
            }
        });
