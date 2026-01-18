/* ========================================
   DARKMODE.JS - DARK MODE FUNCTIONALITY
   ======================================== */

// Check saved theme preference
function initDarkMode() {
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        updateToggleIcon(true);
    }
}

// Toggle dark mode
function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark-mode');
    
    // Save preference
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    
    // Update icon
    updateToggleIcon(isDark);
}

// Update toggle button icon
function updateToggleIcon(isDark) {
    const icon = document.querySelector('.toggle-icon');
    if (icon) {
        icon.textContent = isDark ? 'Light' : 'Dark';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Load saved theme
    initDarkMode();
    
    // Add event listener to toggle button
    const toggleBtn = document.getElementById('dark-mode-toggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleDarkMode);
    }
    
    console.log('Dark mode initialized');
});
