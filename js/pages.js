// ============================================
// Pages JavaScript - Shared functionality for all pages
// ============================================

/**
 * Display resources in a grid
 * @param {Array} resources - Array of resource objects
 * @param {string} containerId - ID of the container element
 */
function displayResources(resources, containerId) {
    const container = document.getElementById(containerId);
    
    if (!container) return;

    if (resources.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📭</div>
                <h3>No resources found</h3>
                <p>Try adjusting your filters or search query</p>
            </div>
        `;
        return;
    }

    container.innerHTML = resources.map(resource => `
        <div class="resource-card">
            <div class="resource-card-header">
                <span class="resource-type">${resource.type}</span>
            </div>
            <h4>${resource.title}</h4>
            <p>${resource.description}</p>
            <div class="resource-meta">
                <span class="resource-subject">${resource.subject}</span>
                <span>${formatDate(resource.date)}</span>
            </div>
        </div>
    `).join('');
}

// Initialize mobile menu on all pages
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
            });
        });
    }
});

