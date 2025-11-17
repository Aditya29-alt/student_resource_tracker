// ============================================
// Main Application JavaScript
// ============================================

// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    // Skip auth check on login page
    if (window.location.pathname === '/index.html' || window.location.pathname === '/') {
        return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/index.html';
        return;
    }

    // Initialize app
    initializeApp();
});

// Initialize application
async function initializeApp() {
    setupMobileMenu();
    setupDarkMode();
    await loadUserInfo();
}

// Setup mobile menu
function setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });

        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
            });
        });
    }
}

// Setup dark mode
function setupDarkMode() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const darkMode = user.darkMode || false;
    
    if (darkMode) {
        document.body.classList.add('dark-mode');
    }

    // Dark mode toggle button
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', toggleDarkMode);
        darkModeToggle.textContent = darkMode ? '☀️' : '🌙';
    }
}

// Toggle dark mode
async function toggleDarkMode() {
    const body = document.body;
    const isDark = body.classList.contains('dark-mode');
    
    body.classList.toggle('dark-mode');
    const newDarkMode = !isDark;

    // Update user preference
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    user.darkMode = newDarkMode;
    localStorage.setItem('user', JSON.stringify(user));

    // Update toggle button
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.textContent = newDarkMode ? '☀️' : '🌙';
    }

    // Save to server
    try {
        await authAPI.updateDarkMode(newDarkMode);
    } catch (error) {
        console.error('Failed to update dark mode preference:', error);
    }
}

// Load user info
async function loadUserInfo() {
    try {
        const response = await authAPI.getMe();
        if (response && response.ok) {
            const user = response.data.user;
            localStorage.setItem('user', JSON.stringify(user));
            
            // Update UI with user info
            const userInfoElement = document.getElementById('userInfo');
            if (userInfoElement) {
                userInfoElement.textContent = user.username;
            }
        }
    } catch (error) {
        console.error('Failed to load user info:', error);
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/index.html';
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}


