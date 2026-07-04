const AUTH_KEY = 'portfolioLoggedIn';
const USER_KEY = 'portfolioRegisteredUser';
const USERS_KEY = 'portfolioRegisteredUsers';
const LOGIN_PAGE = 'login.html';
const REGISTER_PAGE = 'register.html';
const HOME_PAGE = 'index.html';
const validUsername = 'lance';
const validPassword = '12345';

const currentPage = window.location.pathname.split('/').pop() || HOME_PAGE;
const isLoginPage = currentPage.toLowerCase() === LOGIN_PAGE;
const isRegisterPage = currentPage.toLowerCase() === REGISTER_PAGE;
const isLoggedIn = localStorage.getItem(AUTH_KEY) === 'true';

if (!isLoginPage && !isRegisterPage && !isLoggedIn) {
    window.location.replace(LOGIN_PAGE);
}

if ((isLoginPage || isRegisterPage) && isLoggedIn) {
    window.location.replace(HOME_PAGE);
}

function readSavedJson(key, fallbackValue) {
    try {
        return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallbackValue));
    } catch (error) {
        localStorage.removeItem(key);
        return fallbackValue;
    }
}

function getRegisteredUsers() {
    const savedUsers = readSavedJson(USERS_KEY, []);
    const registeredUsers = Array.isArray(savedUsers) ? savedUsers : [];
    const oldSavedUser = readSavedJson(USER_KEY, null);

    if (oldSavedUser && oldSavedUser.username && oldSavedUser.password) {
        const alreadySaved = registeredUsers.some((user) => user.username === oldSavedUser.username);

        if (!alreadySaved) {
            registeredUsers.push(oldSavedUser);
            localStorage.setItem(USERS_KEY, JSON.stringify(registeredUsers));
        }
    }

    return registeredUsers;
}

function saveRegisteredUser(username, password) {
    const users = getRegisteredUsers();
    users.push({ username, password });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(USER_KEY, JSON.stringify({ username, password }));
}

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.querySelector('#loginForm');
    const loginMessage = document.querySelector('#loginMessage');
    const registerForm = document.querySelector('#registerForm');
    const registerMessage = document.querySelector('#registerMessage');
    const logoutButton = document.querySelector('#logoutButton');
    const registeredListButton = document.querySelector('#registeredListButton');
    const feedbackForm = document.querySelector('#feedbackForm');
    const feedbackMessage = document.querySelector('#feedbackMessage');

    function createRegisteredModal() {
        const modal = document.createElement('div');
        modal.className = 'registered-modal';
        modal.setAttribute('aria-hidden', 'true');
        modal.innerHTML = `
            <div class="registered-card card" role="dialog" aria-modal="true" aria-labelledby="registeredTitle">
                <div class="registered-header">
                    <h2 id="registeredTitle" class="registered-title">Registered Lists</h2>
                    <button class="registered-close" type="button" aria-label="Close registered list">&times;</button>
                </div>
                <div id="registeredContent"></div>
            </div>
        `;
        document.body.appendChild(modal);
        return modal;
    }

    function renderRegisteredUsers(modal) {
        const registeredContent = modal.querySelector('#registeredContent');
        const registeredUsers = getRegisteredUsers();

        registeredContent.textContent = '';

        if (!registeredUsers.length) {
            const emptyMessage = document.createElement('p');
            emptyMessage.className = 'registered-empty';
            emptyMessage.textContent = 'No registered accounts yet.';
            registeredContent.appendChild(emptyMessage);
            return;
        }

        const table = document.createElement('table');
        table.className = 'registered-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Username</th>
                    <th>Password</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const tableBody = table.querySelector('tbody');

        registeredUsers.forEach((user) => {
            const row = document.createElement('tr');
            const usernameCell = document.createElement('td');
            const passwordCell = document.createElement('td');

            usernameCell.textContent = user.username;
            passwordCell.textContent = user.password;
            row.append(usernameCell, passwordCell);
            tableBody.appendChild(row);
        });

        registeredContent.appendChild(table);
    }

    function openRegisteredModal(modal) {
        renderRegisteredUsers(modal);
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    }

    function closeRegisteredModal(modal) {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const username = loginForm.username.value.trim().toLowerCase();
            const password = loginForm.password.value;
            const registeredUsers = getRegisteredUsers();
            const matchesDefaultUser = username === validUsername && password === validPassword;
            const matchesRegisteredUser = registeredUsers.some((user) => (
                username === user.username && password === user.password
            ));

            if (matchesDefaultUser || matchesRegisteredUser) {
                localStorage.setItem(AUTH_KEY, 'true');
                window.location.href = HOME_PAGE;
                return;
            }

            loginMessage.textContent = 'Wrong username or password. Please try again.';
            loginForm.password.value = '';
            loginForm.password.focus();
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const username = registerForm.username.value.trim().toLowerCase();
            const password = registerForm.password.value;
            const confirmPassword = registerForm.confirmPassword.value;
            const registeredUsers = getRegisteredUsers();
            const usernameTaken = username === validUsername || registeredUsers.some((user) => user.username === username);

            registerMessage.classList.remove('success');

            if (!registerForm.checkValidity()) {
                registerForm.reportValidity();
                return;
            }

            if (!username || !password || !confirmPassword) {
                registerMessage.textContent = 'Please complete all fields.';
                return;
            }

            if (usernameTaken) {
                registerMessage.textContent = 'Username already exists. Please choose another one.';
                registerForm.username.focus();
                return;
            }

            if (password !== confirmPassword) {
                registerMessage.textContent = 'Passwords do not match.';
                registerForm.confirmPassword.value = '';
                registerForm.confirmPassword.focus();
                return;
            }

            saveRegisteredUser(username, password);
            registerMessage.textContent = 'Registration successful. Redirecting to login...';
            registerMessage.classList.add('success');

            setTimeout(() => {
                window.location.href = LOGIN_PAGE;
            }, 900);
        });
    }

    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem(AUTH_KEY);
            window.location.href = LOGIN_PAGE;
        });
    }

    if (registeredListButton) {
        const registeredModal = createRegisteredModal();
        const registeredClose = registeredModal.querySelector('.registered-close');

        registeredListButton.addEventListener('click', () => {
            openRegisteredModal(registeredModal);
        });

        registeredClose.addEventListener('click', () => {
            closeRegisteredModal(registeredModal);
        });

        registeredModal.addEventListener('click', (event) => {
            if (event.target === registeredModal) {
                closeRegisteredModal(registeredModal);
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeRegisteredModal(registeredModal);
            }
        });
    }

    if (feedbackForm) {
        feedbackForm.addEventListener('submit', (event) => {
            event.preventDefault();

            if (!feedbackForm.checkValidity()) {
                feedbackForm.reportValidity();
                return;
            }

            feedbackMessage.textContent = 'Thank you! Your feedback has been submitted.';
            feedbackForm.reset();
        });
    }
});
