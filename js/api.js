// ============================================
// API Utility Functions
// ============================================

const API_BASE = window.location.origin;

// Get auth token
function getToken() {
    return localStorage.getItem('token');
}

// Make authenticated API request
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...(options.headers || {})
        }
    });

    // Handle unauthorized
    if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/index.html';
        return null;
    }

    const data = await response.json();
    return { data, status: response.status, ok: response.ok };
}

// Resources API
const resourcesAPI = {
    // Get all resources with filters
    getAll: async (filters = {}) => {
        const params = new URLSearchParams();
        Object.keys(filters).forEach(key => {
            if (filters[key]) {
                params.append(key, filters[key]);
            }
        });
        const query = params.toString();
        return await apiRequest(`/api/resources${query ? '?' + query : ''}`);
    },

    // Get single resource
    getOne: async (id) => {
        return await apiRequest(`/api/resources/${id}`);
    },

    // Upload resource
    upload: async (formData) => {
        const token = getToken();
        const response = await fetch(`${API_BASE}/api/resources`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (response.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/index.html';
            return null;
        }

        const data = await response.json();
        return { data, status: response.status, ok: response.ok };
    },

    // Update resource
    update: async (id, updates) => {
        return await apiRequest(`/api/resources/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
    },

    // Delete resource
    delete: async (id) => {
        return await apiRequest(`/api/resources/${id}`, {
            method: 'DELETE'
        });
    },

    // Get subjects
    getSubjects: async () => {
        return await apiRequest('/api/resources/meta/subjects');
    },

    // Get types
    getTypes: async () => {
        return await apiRequest('/api/resources/meta/types');
    }
};

// Downloads API
const downloadsAPI = {
    // Download resource
    download: async (resourceId) => {
        const token = getToken();
        const response = await fetch(`${API_BASE}/api/downloads/${resourceId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = response.headers.get('content-disposition')?.split('filename=')[1] || 'download';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            return { ok: true };
        }

        const data = await response.json();
        return { data, ok: false };
    },

    // Get download history
    getHistory: async () => {
        return await apiRequest('/api/downloads/history');
    },

    // Get download stats
    getStats: async () => {
        return await apiRequest('/api/downloads/stats');
    }
};

// Favorites API
const favoritesAPI = {
    // Add to favorites
    add: async (resourceId) => {
        return await apiRequest(`/api/favorites/${resourceId}`, {
            method: 'POST'
        });
    },

    // Remove from favorites
    remove: async (resourceId) => {
        return await apiRequest(`/api/favorites/${resourceId}`, {
            method: 'DELETE'
        });
    },

    // Get all favorites
    getAll: async () => {
        return await apiRequest('/api/favorites');
    },

    // Check if favorited
    check: async (resourceId) => {
        return await apiRequest(`/api/favorites/check/${resourceId}`);
    }
};

// Auth API
const authAPI = {
    // Get current user
    getMe: async () => {
        return await apiRequest('/auth/me');
    },

    // Update dark mode
    updateDarkMode: async (darkMode) => {
        return await apiRequest('/auth/dark-mode', {
            method: 'PUT',
            body: JSON.stringify({ darkMode })
        });
    }
};


