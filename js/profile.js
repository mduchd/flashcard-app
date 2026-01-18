/* ========================================
   PROFILE.JS - QUẢN LÝ TÀI KHOẢN
   ======================================== */

// ===== 1. HIỂN THỊ MÀN PROFILE =====
function showProfileScreen() {
    if (!currentUser) return;
    
    // Chuyển sang màn profile
    showScreen('profile');
    
    // Load thông tin user vào form
    document.getElementById('profile-fullname').value = currentUser.fullName || '';
    document.getElementById('profile-username').value = currentUser.username;
    
    // Update avatar preview
    updateUserAvatar();
    
    // Highlight current avatar if exists
    if (currentUser.avatar) {
        highlightSelectedAvatar(currentUser.avatar);
    }
}

// ===== 2. CẬP NHẬT THÔNG TIN =====
function updateProfile(fullName) {
    if (!currentUser) return false;
    
    if (!fullName || fullName.trim() === '') {
        showToast('Vui lòng nhập họ tên!', 'warning');
        return false;
    }
    
    // Cập nhật tên
    currentUser.fullName = fullName.trim();
    
    // Lưu vào localStorage
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Cập nhật trong danh sách users
    let users = getAllUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].fullName = fullName.trim();
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Cập nhật UI
    updateUserAvatar();
    
    showToast('Đã cập nhật thông tin!', 'success');
    return true;
}

// ===== 3. ĐỔI MẬT KHẨU =====
function changePassword(currentPassword, newPassword, confirmPassword) {
    if (!currentUser) return false;
    
    // Validate
    if (!currentPassword || !newPassword || !confirmPassword) {
        showToast('Vui lòng nhập đầy đủ thông tin!', 'warning');
        return false;
    }
    
    // Kiểm tra mật khẩu hiện tại
    if (currentUser.password !== currentPassword) {
        showToast('Mật khẩu hiện tại không đúng!', 'error');
        return false;
    }
    
    // Kiểm tra mật khẩu mới
    if (newPassword.length < 6) {
        showToast('Mật khẩu mới phải có ít nhất 6 ký tự!', 'warning');
        return false;
    }
    
    // Kiểm tra xác nhận mật khẩu
    if (newPassword !== confirmPassword) {
        showToast('Mật khẩu xác nhận không khớp!', 'error');
        return false;
    }
    
    // Đổi mật khẩu
    currentUser.password = newPassword;
    
    // Lưu vào localStorage
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Cập nhật trong danh sách users
    let users = getAllUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].password = newPassword;
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    showToast('Đã đổi mật khẩu thành công!', 'success');
    
    // Reset form
    document.getElementById('password-form').reset();
    
    return true;
}

// ===== 4. CẬP NHẬT AVATAR =====
function updateUserAvatar() {
    if (!currentUser) return;
    
    const avatar = document.getElementById('user-avatar');
    const dropdownName = document.getElementById('dropdown-user-name');
    const dropdownEmail = document.getElementById('dropdown-user-email');
    const avatarPreview = document.getElementById('current-avatar-preview');
    
    if (avatar) {
        // Ưu tiên: image > emoji > initials
        if (currentUser.avatarImage) {
            avatar.innerHTML = `<img src="${currentUser.avatarImage}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
        } else if (currentUser.avatar) {
            avatar.innerHTML = '';
            avatar.textContent = currentUser.avatar;
            avatar.style.fontSize = '1.25rem';
        } else {
            avatar.innerHTML = '';
            const initials = getInitials(currentUser.fullName || currentUser.username);
            avatar.textContent = initials;
            avatar.style.fontSize = '';
        }
    }
    
    // Update preview trong profile screen
    if (avatarPreview) {
        if (currentUser.avatarImage) {
            avatarPreview.innerHTML = `<img src="${currentUser.avatarImage}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
        } else if (currentUser.avatar) {
            avatarPreview.innerHTML = '';
            avatarPreview.textContent = currentUser.avatar;
        } else {
            avatarPreview.innerHTML = '';
            avatarPreview.textContent = getInitials(currentUser.fullName || currentUser.username);
        }
    }
    
    if (dropdownName) {
        dropdownName.textContent = currentUser.fullName || currentUser.username;
    }
    
    if (dropdownEmail) {
        dropdownEmail.textContent = currentUser.username;
    }
}

// Lưu avatar mới
function saveAvatar(avatarEmoji) {
    if (!currentUser) return;
    
    currentUser.avatar = avatarEmoji;
    
    // Lưu vào localStorage
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Cập nhật trong danh sách users
    let users = getAllUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].avatar = avatarEmoji;
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Cập nhật UI
    updateUserAvatar();
    
    // Highlight selected avatar
    highlightSelectedAvatar(avatarEmoji);
}

// Highlight avatar đang được chọn
function highlightSelectedAvatar(avatarEmoji) {
    const options = document.querySelectorAll('.avatar-option');
    options.forEach(option => {
        option.classList.remove('selected');
        if (option.dataset.avatar === avatarEmoji) {
            option.classList.add('selected');
        }
    });
}

// Xử lý upload ảnh từ máy
function handleAvatarUpload(file) {
    if (!file || !currentUser) return;
    
    // Kiểm tra file type
    if (!file.type.startsWith('image/')) {
        showToast('Vui lòng chọn file ảnh!', 'warning');
        return;
    }
    
    // Kiểm tra size (max 500KB)
    if (file.size > 500 * 1024) {
        showToast('Ảnh quá lớn! Vui lòng chọn ảnh dưới 500KB.', 'warning');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        
        // Lưu vào user
        currentUser.avatarImage = imageData;
        currentUser.avatar = null; // Clear emoji avatar
        
        // Lưu vào localStorage
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Cập nhật trong danh sách users
        let users = getAllUsers();
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex].avatarImage = imageData;
            users[userIndex].avatar = null;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Cập nhật UI
        updateUserAvatar();
        
        // Clear selection
        highlightSelectedAvatar('');
    };
    
    reader.readAsDataURL(file);
}

// Lấy chữ cái đầu của tên
function getInitials(name) {
    if (!name) return 'U';
    
    const words = name.trim().split(' ');
    if (words.length === 1) {
        return words[0].charAt(0).toUpperCase();
    }
    
    // Lấy chữ cái đầu của từ đầu và từ cuối
    return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
}

// ===== 5. TOGGLE DROPDOWN =====
function toggleUserDropdown() {
    const dropdown = document.getElementById('user-dropdown');
    if (dropdown) {
        dropdown.classList.toggle('hidden');
    }
}

// Đóng dropdown khi click ra ngoài
document.addEventListener('click', function(e) {
    const avatarContainer = document.querySelector('.user-avatar-container');
    const dropdown = document.getElementById('user-dropdown');
    
    if (dropdown && !dropdown.classList.contains('hidden')) {
        // Nếu click ra ngoài avatar container
        if (!avatarContainer.contains(e.target)) {
            dropdown.classList.add('hidden');
        }
    }
});

// ===== 6. GẮN SỰ KIỆN =====
document.addEventListener('DOMContentLoaded', function() {
    
    // Click avatar để toggle dropdown
    const avatar = document.getElementById('user-avatar');
    if (avatar) {
        avatar.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleUserDropdown();
        });
    }
    
    // Link Profile
    const profileLink = document.getElementById('profile-link');
    if (profileLink) {
        profileLink.addEventListener('click', function(e) {
            e.preventDefault();
            showProfileScreen();
            // Đóng dropdown
            document.getElementById('user-dropdown').classList.add('hidden');
        });
    }
    
    // Link Logout trong dropdown
    const logoutLink = document.getElementById('logout-link');
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            logoutUser();
        });
    }
    
    // Nút quay lại từ profile
    const backFromProfile = document.getElementById('back-from-profile');
    if (backFromProfile) {
        backFromProfile.addEventListener('click', function() {
            showScreen('home');
        });
    }
    
    // Form cập nhật thông tin
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const fullName = document.getElementById('profile-fullname').value;
            updateProfile(fullName);
        });
    }
    
    // Form đổi mật khẩu
    const passwordForm = document.getElementById('password-form');
    if (passwordForm) {
        passwordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const currentPwd = document.getElementById('current-password').value;
            const newPwd = document.getElementById('new-password').value;
            const confirmPwd = document.getElementById('confirm-password').value;
            
            if (changePassword(currentPwd, newPwd, confirmPwd)) {
                // Success
            }
        });
    }
    
    // Avatar options
    const avatarOptions = document.querySelectorAll('.avatar-option');
    avatarOptions.forEach(option => {
        option.addEventListener('click', function() {
            const emoji = this.dataset.avatar;
            // Clear image avatar when selecting emoji
            if (currentUser) {
                currentUser.avatarImage = null;
            }
            saveAvatar(emoji);
        });
    });
    
    // Avatar file upload
    const avatarFile = document.getElementById('avatar-file');
    if (avatarFile) {
        avatarFile.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                handleAvatarUpload(file);
            }
        });
    }
    
    console.log('Profile.js đã sẵn sàng!');
});
