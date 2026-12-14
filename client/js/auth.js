// Вызывается на каждой защищённой странице
function requireAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

// Прикрепляем к кнопкам выхода
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#logoutBtn, #logoutBtn2').forEach(btn => {
        if (btn) btn.addEventListener('click', logout);
    });
});