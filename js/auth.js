// ============================================
// Authentication Functions
// ============================================

const API_BASE = window.location.origin;

// Utility: Get auth token
function getToken() {
    return localStorage.getItem('token');
}

// Utility: Set auth token
function setToken(token) {
    localStorage.setItem('token', token);
}

// Utility: Remove auth token
function removeToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// Utility: Get user info
function getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Utility: Set user info
function setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

function showSignup() {
    document.getElementById("loginBox").classList.add("hidden");
    document.getElementById("signupBox").classList.remove("hidden");
}

function showLogin() {
    document.getElementById("signupBox").classList.add("hidden");
    document.getElementById("loginBox").classList.remove("hidden");
}

// Signup
async function signup() {
    const user = document.getElementById("newUser").value;
    const pass = document.getElementById("newPass").value;
    const error = document.getElementById("signupError");

    if (!user || !pass) {
        error.textContent = "Please fill all fields";
        return;
    }

    if (pass.length < 6) {
        error.textContent = "Password must be at least 6 characters";
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: user, password: pass })
        });

        const data = await res.json();
        
        if (res.ok) {
            setToken(data.token);
            setUser(data.user);
            alert("Signup successful! Redirecting...");
            window.location.href = "/home.html";
        } else {
            error.textContent = data.error || "Signup failed";
        }
    } catch (err) {
        error.textContent = "Server error!";
        console.error(err);
    }
}

// Login
async function login() {
    const role = document.getElementById("role").value;
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const error = document.getElementById("error");

    if (!username || !password) {
        error.textContent = "Please fill all fields!";
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password, role })
        });

        const data = await res.json();
        
        if (res.ok) {
            setToken(data.token);
            setUser(data.user);
            window.location.href = "/home.html";
        } else {
            error.textContent = data.error || "Login failed";
        }
    } catch (err) {
        error.textContent = "Server error!";
        console.error(err);
    }
}

// Logout
function logout() {
    removeToken();
    window.location.href = "/index.html";
}

// Check if user is authenticated
function checkAuth() {
    const token = getToken();
    if (!token) {
        if (window.location.pathname !== '/index.html' && window.location.pathname !== '/') {
            window.location.href = '/index.html';
        }
        return false;
    }
    return true;
}


