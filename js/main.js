// ============================================
// Student Resources Portal - Main JavaScript
// ============================================

// Sample resource data (in a real app, this would come from an API or database)
const resourcesData = [
    {
        id: 1,
        title: "Calculus Fundamentals",
        type: "Notes",
        subject: "Mathematics",
        description: "Complete notes on differential and integral calculus",
        date: "2024-01-15"
    },
    {
        id: 2,
        title: "Physics Assignment 1",
        type: "Assignment",
        subject: "Physics",
        description: "Mechanics problems and solutions",
        date: "2024-01-20"
    },
    {
        id: 3,
        title: "2023 Final Exam Paper",
        type: "PYQ",
        subject: "Computer Science",
        description: "Previous year question paper with solutions",
        date: "2023-12-10"
    },
    {
        id: 4,
        title: "Organic Chemistry Guide",
        type: "Study Material",
        subject: "Chemistry",
        description: "Comprehensive guide to organic reactions",
        date: "2024-01-18"
    },
    {
        id: 5,
        title: "Data Structures Notes",
        type: "Notes",
        subject: "Computer Science",
        description: "Complete notes on arrays, linked lists, and trees",
        date: "2024-01-22"
    },
    {
        id: 6,
        title: "Math Assignment 2",
        type: "Assignment",
        subject: "Mathematics",
        description: "Linear algebra problems",
        date: "2024-01-25"
    }
];

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

/**
 * Initialize the application
 */
function initializeApp() {
    setupMobileMenu();
    loadFeaturedResources();
    setupSubjectFilters();
    setupSearchFunctionality();
}

/**
 * Setup mobile hamburger menu
 */
function setupMobileMenu() {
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
}

/**
 * Load and display featured resources on homepage
 */
function loadFeaturedResources() {
    const featuredContainer = document.getElementById('featuredResources');
    
    if (!featuredContainer) return;

    // Get first 6 resources as featured
    const featured = resourcesData.slice(0, 6);

    featuredContainer.innerHTML = featured.map(resource => `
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

/**
 * Setup subject card click handlers
 */
function setupSubjectFilters() {
    const subjectCards = document.querySelectorAll('.subject-card');
    
    subjectCards.forEach(card => {
        card.addEventListener('click', function() {
            const subject = this.getAttribute('data-subject');
            // In a real app, this would filter resources by subject
            alert(`Filtering by ${subject} - This would navigate to filtered view`);
        });
    });
}

/**
 * Setup search functionality
 */
function setupSearchFunctionality() {
    const searchInput = document.getElementById('searchInput');
    
    if (searchInput) {
        // Search on Enter key press
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });

        // Real-time search (optional - can be enabled)
        // searchInput.addEventListener('input', function() {
        //     performSearch(this.value);
        // });
    }
}

/**
 * Handle search button click
 */
function handleSearch() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput ? searchInput.value.trim() : '';

    if (query === '') {
        alert('Please enter a search term');
        return;
    }

    // Store search query in sessionStorage to use on other pages
    sessionStorage.setItem('searchQuery', query);
    
    // Navigate to a search results page or filter current page
    // For now, we'll show an alert (in a real app, this would navigate to search results)
    const results = performSearch(query);
    
    if (results.length > 0) {
        alert(`Found ${results.length} result(s) for "${query}"`);
        // In a real app: window.location.href = `pages/search.html?q=${encodeURIComponent(query)}`;
    } else {
        alert(`No results found for "${query}"`);
    }
}

/**
 * Perform search across resources
 * @param {string} query - Search query
 * @returns {Array} - Filtered resources
 */
function performSearch(query) {
    const lowerQuery = query.toLowerCase();
    
    return resourcesData.filter(resource => 
        resource.title.toLowerCase().includes(lowerQuery) ||
        resource.description.toLowerCase().includes(lowerQuery) ||
        resource.subject.toLowerCase().includes(lowerQuery) ||
        resource.type.toLowerCase().includes(lowerQuery)
    );
}

/**
 * Format date to readable string
 * @param {string} dateString - Date string
 * @returns {string} - Formatted date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

/**
 * Filter resources by type
 * @param {string} type - Resource type (Notes, Assignments, PYQs, Study Materials)
 * @returns {Array} - Filtered resources
 */
function filterByType(type) {
    return resourcesData.filter(resource => resource.type === type);
}

/**
 * Filter resources by subject
 * @param {string} subject - Subject name
 * @returns {Array} - Filtered resources
 */
function filterBySubject(subject) {
    return resourcesData.filter(resource => 
        resource.subject.toLowerCase() === subject.toLowerCase()
    );
}

// Export functions for use in other scripts (if using modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        resourcesData,
        performSearch,
        filterByType,
        filterBySubject,
        formatDate
    };
}

