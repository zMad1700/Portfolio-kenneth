const settingsMenu = document.querySelector('.settings-menu');
const settingsToggle = document.querySelector('.settings-toggle');
const darkModeToggle = document.querySelector('#darkModeToggle');
const colorChoices = document.querySelectorAll('.color-choice');

const savedDarkMode = localStorage.getItem('darkMode');
const savedTheme = localStorage.getItem('themeColor') || 'purple';

function applyDarkMode(isDark) {
    document.body.classList.toggle('light-mode', !isDark);
    if (darkModeToggle) {
        darkModeToggle.checked = isDark;
    }
}

function applyTheme(theme) {
    document.body.classList.remove('theme-blue', 'theme-pink', 'theme-green');

    if (theme !== 'purple') {
        document.body.classList.add(`theme-${theme}`);
    }

    colorChoices.forEach((choice) => {
        choice.classList.toggle('active', choice.dataset.theme === theme);
    });
}

applyDarkMode(savedDarkMode === null ? true : savedDarkMode === 'true');
applyTheme(savedTheme);

if (settingsToggle && settingsMenu) {
    settingsToggle.addEventListener('click', () => {
        const isOpen = settingsMenu.classList.toggle('open');
        settingsToggle.setAttribute('aria-expanded', isOpen);
    });

    document.addEventListener('click', (event) => {
        if (!settingsMenu.contains(event.target)) {
            settingsMenu.classList.remove('open');
            settingsToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

if (darkModeToggle) {
    darkModeToggle.addEventListener('change', () => {
        applyDarkMode(darkModeToggle.checked);
        localStorage.setItem('darkMode', darkModeToggle.checked);
    });
}

colorChoices.forEach((choice) => {
    choice.addEventListener('click', () => {
        const theme = choice.dataset.theme;
        applyTheme(theme);
        localStorage.setItem('themeColor', theme);
    });
});
