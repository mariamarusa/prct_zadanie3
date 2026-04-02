function updateNav() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const profileLink = document.getElementById('profileLink');
    const teacherLink = document.getElementById('teacherLink');
    const adminLink = document.getElementById('adminLink');
    const logoutBtn = document.getElementById('logoutBtn');
    const loginLink = document.getElementById('loginLink');
    
    if (user) {
        if (profileLink) {
            profileLink.style.display = user.role === 'client' ? 'inline' : 'none';
        }
        if (teacherLink) {
            teacherLink.style.display = user.role === 'teacher' ? 'inline' : 'none';
        }
        if (adminLink) {
            adminLink.style.display = user.role === 'admin' ? 'inline' : 'none';
        }
        if (logoutBtn) logoutBtn.style.display = 'inline';
        if (loginLink) loginLink.style.display = 'none';
        
        if (logoutBtn) {
            logoutBtn.onclick = () => {
                localStorage.removeItem('user');
                window.location.href = 'index.html';
            };
        }
    } else {
        if (profileLink) profileLink.style.display = 'none';
        if (teacherLink) teacherLink.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (loginLink) loginLink.style.display = 'inline';
    }
}

updateNav();