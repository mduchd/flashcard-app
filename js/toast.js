/* ========================================
   TOAST.JS - TOAST NOTIFICATIONS
   ======================================== */

// Toast with Undo + Close button (default duration 6s)
function showToast(message, type = 'info', onUndo = null, duration = 6000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Build HTML - no icon, just message + buttons
    let html = `<span class="toast-message">${message}</span>`;
    
    // Add undo button if callback provided
    if (onUndo) {
        html += `<button class="toast-undo-btn">Hoàn tác</button>`;
    }
    
    // Add close button
    html += `<button class="toast-close-btn"><i data-lucide="x"></i></button>`;
    
    toast.innerHTML = html;
    container.appendChild(toast);
    
    // Initialize Lucide icons for close button
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Show animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Close button
    toast.querySelector('.toast-close-btn').addEventListener('click', function() {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    });
    
    // Undo button
    if (onUndo) {
        toast.querySelector('.toast-undo-btn').addEventListener('click', function() {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
            onUndo();
        });
    }
    
    // Auto remove after duration
    const autoRemove = setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
    
    return toast;
}

// Shortcut functions (longer duration for user to read)
function toastSuccess(message, onUndo = null) { showToast(message, 'success', onUndo); }
function toastError(message, onUndo = null) { showToast(message, 'error', onUndo); }
function toastWarning(message, onUndo = null) { showToast(message, 'warning', onUndo); }
function toastInfo(message, onUndo = null) { showToast(message, 'info', onUndo); }

// Legacy function for compatibility
function showToastWithUndo(message, onUndo, duration = 6000) {
    showToast(message, 'warning', onUndo, duration);
}

// ===== CUSTOM CONFIRM MODAL =====
function showConfirm(message, onConfirm) {
    const modal = document.createElement('div');
    modal.className = 'confirm-modal';
    modal.innerHTML = `
        <div class="confirm-box">
            <p class="confirm-message">${message}</p>
            <div class="confirm-buttons">
                <button class="btn confirm-cancel">Hủy</button>
                <button class="btn btn-danger confirm-ok">Xác nhận</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
    
    modal.querySelector('.confirm-cancel').addEventListener('click', function() {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    });
    
    modal.querySelector('.confirm-ok').addEventListener('click', function() {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
        if (onConfirm) onConfirm();
    });
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('show');
            setTimeout(() => modal.remove(), 300);
        }
    });
}

console.log('Toast.js đã sẵn sàng!');
