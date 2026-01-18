/* ========================================
   AUTH.JS - AUTHENTICATION (ĐĂNG NHẬP/ĐĂNG KÝ)
   ======================================== */

// ===== BIẾN TOÀN CỤC =====
let currentUser = null; // User đang đăng nhập

// ===== 1. KIỂM TRA NGƯỜI DÙNG ĐÃ ĐĂNG NHẬP CHƯA =====
function checkAuth() {
    // Lấy thông tin user từ localStorage
    const savedUser = localStorage.getItem('currentUser');
    
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        console.log('User đã đăng nhập:', currentUser.username);
        return true;
    }
    
    console.log('Chưa đăng nhập');
    return false;
}

// ===== 2. ĐĂNG KÝ TÀI KHOẢN MỚI =====
function registerUser(username, password, fullName) {
    // Validate input
    if (!username || !password) {
        showToast('Vui lòng nhập đầy đủ thông tin!', 'warning');
        return false;
    }
    
    if (username.length < 3) {
        showToast('Tên đăng nhập phải có ít nhất 3 ký tự!', 'warning');
        return false;
    }
    
    if (password.length < 6) {
        showToast('Mật khẩu phải có ít nhất 6 ký tự!', 'warning');
        return false;
    }
    
    // Lấy danh sách users hiện có
    let users = getAllUsers();
    
    // Kiểm tra username đã tồn tại chưa
    const existingUser = users.find(u => u.username === username);
    if (existingUser) {
        showToast('Tên đăng nhập đã tồn tại!', 'error');
        return false;
    }
    
    // Tạo user mới
    const newUser = {
        id: Date.now(),
        username: username,
        password: password, // Lưu ý: Trong thực tế phải hash password!
        fullName: fullName || username,
        createdAt: new Date().toISOString(),
        flashcardSets: [] // Dữ liệu flashcard của user này
    };
    
    // Thêm vào danh sách
    users.push(newUser);
    
    // Lưu vào localStorage
    localStorage.setItem('users', JSON.stringify(users));
    
    console.log('Đăng ký thành công:', username);
    showToast('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
    
    return true;
}

// ===== 3. ĐĂNG NHẬP =====
function loginUser(username, password) {
    // Validate
    if (!username || !password) {
        showToast('Vui lòng nhập đầy đủ thông tin!', 'warning');
        return false;
    }
    
    // Lấy danh sách users
    const users = getAllUsers();
    
    // Tìm user
    const user = users.find(u => u.username === username);
    
    if (!user) {
        showToast('Tên đăng nhập không tồn tại!', 'error');
        return false;
    }
    
    // Kiểm tra mật khẩu
    if (user.password !== password) {
        showToast('Mật khẩu không đúng!', 'error');
        return false;
    }
    
    // Đăng nhập thành công
    currentUser = user;
    
    // Lưu thông tin đăng nhập
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    console.log('Đăng nhập thành công:', username);
    
    return true;
}

// ===== 4. ĐĂNG XUẤT =====
function logoutUser() {
    showConfirm('Bạn có chắc muốn đăng xuất?', function() {
        // Xóa thông tin đăng nhập
        localStorage.removeItem('currentUser');
        currentUser = null;
        
        console.log('Đã đăng xuất');
        
        // Reload trang về màn login
        location.reload();
    });
}

// ===== 5. LẤY TẤT CẢ USERS =====
function getAllUsers() {
    const usersData = localStorage.getItem('users');
    
    if (usersData) {
        return JSON.parse(usersData);
    }
    
    return []; // Chưa có user nào
}

// ===== 6. LƯU DỮ LIỆU FLASHCARD CHO USER HIỆN TẠI =====
function saveUserFlashcards(sets) {
    if (!currentUser) {
        console.error('Chưa đăng nhập!');
        return;
    }
    
    // Lấy tất cả users
    let users = getAllUsers();
    
    // Tìm user hiện tại
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex !== -1) {
        // Cập nhật dữ liệu flashcard
        users[userIndex].flashcardSets = sets;
        
        // Lưu lại
        localStorage.setItem('users', JSON.stringify(users));
        
        // Cập nhật currentUser
        currentUser.flashcardSets = sets;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        console.log('Đã lưu dữ liệu cho user:', currentUser.username);
    }
}

// ===== 7. LOAD DỮ LIỆU FLASHCARD CỦA USER HIỆN TẠI =====
function loadUserFlashcards() {
    if (!currentUser) {
        console.error('Chưa đăng nhập!');
        return [];
    }
    
    // Lấy tất cả users
    const users = getAllUsers();
    
    // Tìm user hiện tại
    const user = users.find(u => u.id === currentUser.id);
    
    if (user && user.flashcardSets) {
        console.log('Đã load dữ liệu cho user:', currentUser.username);
        return user.flashcardSets;
    }
    
    return [];
}

// ===== 8. HIỂN THỊ MÀN LOGIN/REGISTER =====
function showAuthScreen(mode = 'login') {
    // Ẩn tất cả màn hình khác
    const allScreens = document.querySelectorAll('.screen');
    allScreens.forEach(screen => screen.classList.remove('active'));
    
    // Hiện màn auth
    const authScreen = document.getElementById('auth-screen');
    if (authScreen) {
        authScreen.classList.add('active');
        
        // Chuyển đổi giữa login/register
        if (mode === 'login') {
            document.getElementById('login-form-container').classList.remove('hidden');
            document.getElementById('register-form-container').classList.add('hidden');
        } else {
            document.getElementById('login-form-container').classList.add('hidden');
            document.getElementById('register-form-container').classList.remove('hidden');
        }
    }
}

// ===== 9. HIỂN THỊ THÔNG TIN USER Ở HEADER =====
function updateUserHeader() {
    if (!currentUser) return;
    
    // Gọi function từ profile.js
    if (typeof updateUserAvatar === 'function') {
        updateUserAvatar();
    }
}

// ===== 10. GẮN SỰ KIỆN CHO FORM =====
document.addEventListener('DOMContentLoaded', function() {
    
    // Form đăng nhập
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;
            
            if (loginUser(username, password)) {
                // Đăng nhập thành công
                location.reload(); // Reload để load dữ liệu user
            }
        });
    }
    
    // Form đăng ký
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('register-username').value.trim();
            const password = document.getElementById('register-password').value;
            const fullName = document.getElementById('register-fullname').value.trim();
            
            if (registerUser(username, password, fullName)) {
                // Chuyển về màn login
                showAuthScreen('login');
            }
        });
    }
    
    // Nút chuyển đổi login/register
    const showRegisterBtn = document.getElementById('show-register');
    if (showRegisterBtn) {
        showRegisterBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showAuthScreen('register');
        });
    }
    
    const showLoginBtn = document.getElementById('show-login');
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showAuthScreen('login');
        });
    }
    
    console.log('Auth.js đã sẵn sàng!');
});
