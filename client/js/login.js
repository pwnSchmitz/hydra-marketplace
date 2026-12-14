document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Login page loaded');

    // Если уже авторизован — редирект
    if (localStorage.getItem('token')) {
        console.log('🔑 Token found → redirect to index');
        window.location.href = 'index.html';
        return;
    }

    const tabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const errorBox = document.getElementById('authError');

    // Переключение табов
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const mode = tab.dataset.mode;
            if (mode === 'login') {
                loginForm.classList.remove('hidden');
                registerForm.classList.add('hidden');
            } else {
                loginForm.classList.add('hidden');
                registerForm.classList.remove('hidden');
            }
            errorBox.classList.remove('show');
        });
    });

    function showError(msg) {
        console.error('❌ Error:', msg);
        errorBox.textContent = msg;
        errorBox.classList.add('show');
    }

    // === ВХОД ===
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // ← ВАЖНО: отменяем стандартный сабмит
            console.log('📤 Login submit triggered');

            const btn = document.getElementById('loginSubmit');
            const login = document.getElementById('loginInput').value.trim();
            const password = document.getElementById('passwordInput').value;

            if (!login || !password) {
                showError('Заполните все поля');
                return;
            }

            btn.disabled = true;
            btn.textContent = 'Вход...';
            errorBox.classList.remove('show');

            try {
                console.log('🌐 Fetching http://localhost:3000/api/auth/login');
                const response = await fetch('http://localhost:3000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ login, password })
                });

                console.log('📥 Response status:', response.status);
                const data = await response.json();
                console.log('📦 Response data:', data);

                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('userId', String(data.userId));
                    console.log('✅ Token saved → redirect');
                    window.location.href = 'index.html';
                } else {
                    showError(data.error || 'Ошибка входа');
                    btn.disabled = false;
                    btn.textContent = 'Войти в аккаунт';
                }
            } catch (err) {
                console.error('💥 Fetch error:', err);
                showError('Сервер недоступен. Запущен ли бэкенд на порту 3000?');
                btn.disabled = false;
                btn.textContent = 'Войти в аккаунт';
            }
        });
    } else {
        console.error('❌ loginForm not found in DOM!');
    }

    // === РЕГИСТРАЦИЯ ===
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log('📤 Register submit triggered');

            const btn = document.getElementById('regSubmit');
            const login = document.getElementById('regLogin').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;

            if (!login || !email || !password) {
                showError('Заполните все поля');
                return;
            }

            btn.disabled = true;
            btn.textContent = 'Создание...';
            errorBox.classList.remove('show');

            try {
                console.log('🌐 Fetching http://localhost:3000/api/auth/register');
                const response = await fetch('http://localhost:3000/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ login, password, email })
                });

                console.log('📥 Response status:', response.status);
                const data = await response.json();
                console.log('📦 Response data:', data);

                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('userId', String(data.userId));
                    console.log('✅ Registered → redirect');
                    window.location.href = 'index.html';
                } else {
                    showError(data.error || 'Ошибка регистрации');
                    btn.disabled = false;
                    btn.textContent = 'Создать аккаунт';
                }
            } catch (err) {
                console.error('💥 Fetch error:', err);
                showError('Сервер недоступен. Запущен ли бэкенд на порту 3000?');
                btn.disabled = false;
                btn.textContent = 'Создать аккаунт';
            }
        });
    } else {
        console.error('❌ registerForm not found in DOM!');
    }
});