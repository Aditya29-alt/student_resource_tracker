// ============================================
// Home Page JavaScript
// ============================================

let currentPage = 1;
let currentFilters = {};

// Load resources on page load
document.addEventListener('DOMContentLoaded', async function() {
    await loadSubjects();
    await loadResources();
    setupSearch();
});

// Load subjects for filter
async function loadSubjects() {
    try {
        const response = await resourcesAPI.getSubjects();
        if (response && response.ok) {
            const select = document.getElementById('filterSubject');
            if (select) {
                response.data.subjects.forEach(subject => {
                    const option = document.createElement('option');
                    option.value = subject;
                    option.textContent = subject;
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Failed to load subjects:', error);
    }
}

// Load resources
async function loadResources(filters = {}, page = 1) {
    const grid = document.getElementById('resourcesGrid');
    if (!grid) return;

    grid.innerHTML = '<div class="loading">Loading resources...</div>';

    try {
        const response = await resourcesAPI.getAll({ ...filters, page, limit: 12 });
        
        if (response && response.ok) {
            const { resources, pagination } = response.data;
            
            if (resources.length === 0) {
                grid.innerHTML = '<div class="empty-state"><p>No resources found</p></div>';
                return;
            }

            displayResources(resources, grid);
            displayPagination(pagination);
            currentPage = page;
            currentFilters = filters;
        } else {
            grid.innerHTML = '<div class="error">Failed to load resources</div>';
        }
    } catch (error) {
        console.error('Error loading resources:', error);
        grid.innerHTML = '<div class="error">Error loading resources</div>';
    }
}

// Display resources
function displayResources(resources, container) {
    container.innerHTML = resources.map(resource => `
        <div class="resource-card">
            <div class="resource-card-header">
                <span class="resource-type">${resource.type}</span>
                <button class="favorite-btn" onclick="toggleFavorite('${resource._id}', this)" data-resource-id="${resource._id}">
                    ⭐
                </button>
            </div>
            <h4>${resource.title}</h4>
            <p>${resource.description}</p>
            <div class="resource-meta">
                <span class="resource-subject">${resource.subject}</span>
                <span>${formatDate(resource.createdAt)}</span>
            </div>
            <div class="resource-actions">
                <button class="download-btn" onclick="downloadResource('${resource._id}')">
                    📥 Download (${resource.downloadCount || 0})
                </button>
                ${resource.uploadedBy && resource.uploadedBy._id === JSON.parse(localStorage.getItem('user') || '{}').id ? `
                    <button class="delete-btn" onclick="deleteResource('${resource._id}')">Delete</button>
                ` : ''}
            </div>
            ${resource.tags && resource.tags.length > 0 ? `
                <div class="resource-tags">
                    ${resource.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');

    // Check favorite status for each resource
    resources.forEach(resource => {
        checkFavoriteStatus(resource._id);
    });
}

// Display pagination
function displayPagination(pagination) {
    const paginationDiv = document.getElementById('pagination');
    if (!paginationDiv || pagination.pages <= 1) {
        if (paginationDiv) paginationDiv.innerHTML = '';
        return;
    }

    let html = '<div class="pagination-controls">';
    
    if (pagination.page > 1) {
        html += `<button onclick="loadResources(currentFilters, ${pagination.page - 1})">Previous</button>`;
    }
    
    html += `<span>Page ${pagination.page} of ${pagination.pages}</span>`;
    
    if (pagination.page < pagination.pages) {
        html += `<button onclick="loadResources(currentFilters, ${pagination.page + 1})">Next</button>`;
    }
    
    html += '</div>';
    paginationDiv.innerHTML = html;
}

// Setup search
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                handleSearch();
            }, 500);
        });
    }
}

// Handle search
function handleSearch() {
    const query = document.getElementById('searchInput').value;
    const filters = { ...currentFilters };
    
    if (query) {
        filters.search = query;
    } else {
        delete filters.search;
    }
    
    loadResources(filters, 1);
}

// Toggle advanced filters
function toggleAdvancedFilters() {
    const filters = document.getElementById('advancedFilters');
    const btn = document.querySelector('.toggle-filters-btn');
    
    if (filters.style.display === 'none') {
        filters.style.display = 'flex';
        btn.textContent = 'Advanced Filters ▲';
    } else {
        filters.style.display = 'none';
        btn.textContent = 'Advanced Filters ▼';
    }
}

// Apply filters
function applyFilters() {
    const filters = {
        type: document.getElementById('filterType').value,
        subject: document.getElementById('filterSubject').value,
        tags: document.getElementById('filterTags').value
    };

    // Remove empty filters
    Object.keys(filters).forEach(key => {
        if (!filters[key]) delete filters[key];
    });

    loadResources(filters, 1);
}

// Clear filters
function clearFilters() {
    document.getElementById('filterType').value = '';
    document.getElementById('filterSubject').value = '';
    document.getElementById('filterTags').value = '';
    document.getElementById('searchInput').value = '';
    loadResources({}, 1);
}

// Download resource
async function downloadResource(resourceId) {
    try {
        const response = await downloadsAPI.download(resourceId);
        if (response && response.ok) {
            // Reload resources to update download count
            await loadResources(currentFilters, currentPage);
        } else {
            alert('Failed to download resource');
        }
    } catch (error) {
        console.error('Download error:', error);
        alert('Error downloading resource');
    }
}

// Toggle favorite
async function toggleFavorite(resourceId, button) {
    try {
        // Check current status
        const checkResponse = await favoritesAPI.check(resourceId);
        const isFavorited = checkResponse && checkResponse.data && checkResponse.data.isFavorited;

        let response;
        if (isFavorited) {
            response = await favoritesAPI.remove(resourceId);
            if (response && response.ok) {
                button.classList.remove('favorited');
            }
        } else {
            response = await favoritesAPI.add(resourceId);
            if (response && response.ok) {
                button.classList.add('favorited');
            }
        }
    } catch (error) {
        console.error('Toggle favorite error:', error);
    }
}

// Check favorite status
async function checkFavoriteStatus(resourceId) {
    try {
        const response = await favoritesAPI.check(resourceId);
        if (response && response.data && response.data.isFavorited) {
            const button = document.querySelector(`[data-resource-id="${resourceId}"]`);
            if (button) {
                button.classList.add('favorited');
            }
        }
    } catch (error) {
        console.error('Check favorite error:', error);
    }
}

// Delete resource
async function deleteResource(resourceId) {
    if (!confirm('Are you sure you want to delete this resource?')) {
        return;
    }

    try {
        const response = await resourcesAPI.delete(resourceId);
        if (response && response.ok) {
            await loadResources(currentFilters, currentPage);
        } else {
            alert('Failed to delete resource');
        }
    } catch (error) {
        console.error('Delete error:', error);
        alert('Error deleting resource');
    }
}

// Show upload modal
function showUploadModal() {
    document.getElementById('uploadModal').style.display = 'block';
}

// Close upload modal
function closeUploadModal() {
    document.getElementById('uploadModal').style.display = 'none';
    document.getElementById('uploadForm').reset();
    document.getElementById('uploadError').textContent = '';
}

// Handle upload
async function handleUpload(event) {
    event.preventDefault();
    
    const formData = new FormData();
    formData.append('title', document.getElementById('uploadTitle').value);
    formData.append('description', document.getElementById('uploadDescription').value);
    formData.append('type', document.getElementById('uploadType').value);
    formData.append('subject', document.getElementById('uploadSubject').value);
    formData.append('tags', document.getElementById('uploadTags').value);
    formData.append('file', document.getElementById('uploadFile').files[0]);

    const errorElement = document.getElementById('uploadError');
    errorElement.textContent = '';

    try {
        const response = await resourcesAPI.upload(formData);
        
        if (response && response.ok) {
            alert('Resource uploaded successfully!');
            closeUploadModal();
            await loadResources(currentFilters, currentPage);
        } else {
            errorElement.textContent = response.data.error || 'Upload failed';
        }
    } catch (error) {
        console.error('Upload error:', error);
        errorElement.textContent = 'Error uploading resource';
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('uploadModal');
    if (event.target === modal) {
        closeUploadModal();
    }
}


