// Global Variables
let currentFilterState = 'all';
let currentFilterCategory = 'all';

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeFilters();
    initializeSearch();
    initializeModals();
});

// Filter Functions
function initializeFilters() {
    const stateFilter = document.getElementById('stateFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    
    if (stateFilter) {
        stateFilter.addEventListener('change', filterSchemes);
    }
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterSchemes);
    }
}

function filterSchemes() {
    const state = document.getElementById('stateFilter').value;
    const category = document.getElementById('categoryFilter').value;
    
    // Show loading spinner
    const grid = document.getElementById('schemesGrid');
    if (grid) {
        grid.innerHTML = '<div class="spinner"></div>';
    }
    
    // Fetch filtered schemes
    fetch(`/api/filter_schemes?state=${state}&category=${category}`)
        .then(response => response.json())
        .then(schemes => {
            displaySchemes(schemes);
        })
        .catch(error => {
            console.error('Error:', error);
            if (grid) {
                grid.innerHTML = '<div class="no-results">Error loading schemes. Please try again.</div>';
            }
        });
}

function filterScholarships() {
    const state = document.getElementById('stateFilter').value;
    
    // Show loading spinner
    const grid = document.getElementById('scholarshipsGrid');
    if (grid) {
        grid.innerHTML = '<div class="spinner"></div>';
    }
    
    // Fetch filtered scholarships
    fetch(`/api/filter_scholarships?state=${state}`)
        .then(response => response.json())
        .then(scholarships => {
            displayScholarships(scholarships);
        })
        .catch(error => {
            console.error('Error:', error);
            if (grid) {
                grid.innerHTML = '<div class="no-results">Error loading scholarships. Please try again.</div>';
            }
        });
}

function displaySchemes(schemes) {
    const grid = document.getElementById('schemesGrid');
    if (!grid) return;
    
    if (schemes.length === 0) {
        grid.innerHTML = '<div class="no-results">No schemes found matching your criteria.</div>';
        return;
    }
    
    let html = '';
    schemes.forEach(scheme => {
        html += `
            <div class="scheme-card">
                <span class="scheme-category">${scheme.category}</span>
                <h3>${scheme.scheme_name}</h3>
                <p>${scheme.description || 'No description available'}</p>
                <div class="scheme-state">State: ${scheme.state}</div>
                ${scheme.income_limit ? `<div class="scheme-income">Income Limit: ₹${parseFloat(scheme.income_limit).toLocaleString('en-IN')}</div>` : ''}
                <a href="${scheme.official_link}" target="_blank" class="btn-apply">Apply Now</a>
            </div>
        `;
    });
    
    grid.innerHTML = html;
}

function displayScholarships(scholarships) {
    const grid = document.getElementById('scholarshipsGrid');
    if (!grid) return;
    
    if (scholarships.length === 0) {
        grid.innerHTML = '<div class="no-results">No scholarships found matching your criteria.</div>';
        return;
    }
    
    let html = '';
    scholarships.forEach(scholarship => {
        html += `
            <div class="scheme-card">
                <span class="scheme-category">Scholarship</span>
                <h3>${scholarship.name}</h3>
                <p><strong>Provider:</strong> ${scholarship.provider}</p>
                <p><strong>Amount:</strong> ${scholarship.amount}</p>
                <div class="scheme-state">State: ${scholarship.state}</div>
                <a href="${scholarship.official_link}" target="_blank" class="btn-apply">Apply Now</a>
            </div>
        `;
    });
    
    grid.innerHTML = html;
}

// Search Functionality
function initializeSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (!searchTerm) {
        alert('Please enter a search term');
        return;
    }
    
    // Search in schemes and scholarships
    const schemeCards = document.querySelectorAll('.scheme-card');
    let found = false;
    
    schemeCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            card.style.display = 'block';
            found = true;
        } else {
            card.style.display = 'none';
        }
    });
    
    if (!found) {
        alert('No results found for your search.');
    }
}

// Modal Functions
function initializeModals() {
    // Add Scheme Modal
    const addSchemeBtn = document.getElementById('addSchemeBtn');
    const addSchemeModal = document.getElementById('addSchemeModal');
    const closeModal = document.querySelector('.close-modal');
    
    if (addSchemeBtn && addSchemeModal) {
        addSchemeBtn.addEventListener('click', function() {
            addSchemeModal.style.display = 'block';
        });
    }
    
    // Add Scholarship Modal
    const addScholarshipBtn = document.getElementById('addScholarshipBtn');
    const addScholarshipModal = document.getElementById('addScholarshipModal');
    
    if (addScholarshipBtn && addScholarshipModal) {
        addScholarshipBtn.addEventListener('click', function() {
            addScholarshipModal.style.display = 'block';
        });
    }
    
    // Close Modal when clicking on X
    document.querySelectorAll('.close-modal').forEach(close => {
        close.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // Close Modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}

// Edit Functions
function editScheme(id) {
    fetch(`/api/get_scheme/${id}`)
        .then(response => response.json())
        .then(scheme => {
            // Populate edit form
            document.getElementById('editSchemeId').value = scheme.id;
            document.getElementById('editSchemeName').value = scheme.scheme_name;
            document.getElementById('editDescription').value = scheme.description;
            document.getElementById('editCategory').value = scheme.category;
            document.getElementById('editState').value = scheme.state;
            document.getElementById('editIncomeLimit').value = scheme.income_limit;
            document.getElementById('editOfficialLink').value = scheme.official_link;
            
            // Show modal
            document.getElementById('editSchemeModal').style.display = 'block';
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error loading scheme details');
        });
}

function editScholarship(id) {
    fetch(`/api/get_scholarship/${id}`)
        .then(response => response.json())
        .then(scholarship => {
            // Populate edit form
            document.getElementById('editScholarshipId').value = scholarship.id;
            document.getElementById('editName').value = scholarship.name;
            document.getElementById('editProvider').value = scholarship.provider;
            document.getElementById('editAmount').value = scholarship.amount;
            document.getElementById('editScholarshipState').value = scholarship.state;
            document.getElementById('editScholarshipLink').value = scholarship.official_link;
            
            // Show modal
            document.getElementById('editScholarshipModal').style.display = 'block';
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error loading scholarship details');
        });
}

// Delete Functions
function deleteScheme(id) {
    if (confirm('Are you sure you want to delete this scheme? This action cannot be undone.')) {
        window.location.href = `/admin/delete_scheme/${id}`;
    }
}

function deleteScholarship(id) {
    if (confirm('Are you sure you want to delete this scholarship? This action cannot be undone.')) {
        window.location.href = `/admin/delete_scholarship/${id}`;
    }
}

// Form Validation
function validateEligibilityForm() {
    const income = document.getElementById('income').value;
    const state = document.getElementById('state').value;
    const category = document.getElementById('category').value;
    const education = document.getElementById('education').value;
    
    if (!income || !state || !category || !education) {
        alert('Please fill in all fields');
        return false;
    }
    
    if (isNaN(income) || income <= 0) {
        alert('Please enter a valid income amount');
        return false;
    }
    
    return true;
}

// Admin Login Form Validation
function validateAdminLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        alert('Please enter username and password');
        return false;
    }
    
    return true;
}

// Print Function for Admin
function printTable(tableId) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write('<html><head><title>Print</title>');
    printWindow.document.write('<style>table { border-collapse: collapse; width: 100%; } th, td { border: 1px solid #ddd; padding: 8px; text-align: left; } th { background: #0b3d91; color: white; }</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(table.outerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
}

// Export Data to CSV
function exportToCSV(tableId, filename) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const rows = table.querySelectorAll('tr');
    const csv = [];
    
    rows.forEach(row => {
        const cols = row.querySelectorAll('td, th');
        const rowData = [];
        cols.forEach(col => {
            rowData.push('"' + col.textContent.replace(/"/g, '""') + '"');
        });
        csv.push(rowData.join(','));
    });
    
    const csvContent = csv.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}