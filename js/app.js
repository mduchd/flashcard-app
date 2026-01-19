/* ========================================
   APP.JS - LOGIC CHÍNH CỦA ỨNG DỤNG
   ======================================== */

// ===== BIẾN TOÀN CỤC =====
let currentScreen = 'home'; // Màn hình hiện tại
let allSets = []; // Mảng chứa tất cả các bộ flashcard
let currentSort = 'newest'; // Cách sắp xếp hiện tại
let currentFilter = 'all'; // Bộ lọc hiện tại

// Helper: Convert timestamp to relative time
function getRelativeTime(timestamp) {
    if (!timestamp) return null;
    
    const now = Date.now();
    const diff = now - timestamp;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
    return `${Math.floor(days / 30)} tháng trước`;
}

// ===== 1. KHỞI TẠO ỨNG DỤNG =====
// Hàm này chạy khi trang web load xong
document.addEventListener('DOMContentLoaded', function() {
    console.log('App đang khởi động...');
    
    // KIỂM TRA ĐĂNG NHẬP
    if (!checkAuth()) {
        // Chưa đăng nhập -> Hiện màn login
        showAuthScreen('login');
        return;
    }
    
    // Đã đăng nhập -> Hiện user info
    updateUserHeader();
    
    // Load dữ liệu từ localStorage của user hiện tại
    loadDataFromStorage();
    
    // Hiển thị các bộ flashcard
    renderSets();
    
    // Gắn sự kiện cho các nút
    attachEventListeners();
    
    // Logo click -> go home
    const logoLink = document.getElementById('logo-link');
    if (logoLink) {
        logoLink.addEventListener('click', function() {
            showScreen('home');
        });
    }
    
    console.log('App đã sẵn sàng cho user:', currentUser.username);
});

// ===== 2. QUẢN LÝ DỮ LIỆU - LOCALSTORAGE =====

// Lưu dữ liệu vào localStorage (theo user)
function saveDataToStorage() {
    try {
        if (!currentUser) {
            console.error('Chưa đăng nhập, không thể lưu!');
            return;
        }
        
        // Lưu dữ liệu cho user hiện tại
        saveUserFlashcards(allSets);
        
        console.log('Đã lưu dữ liệu cho user:', currentUser.username);
    } catch (error) {
        console.error('Lỗi khi lưu dữ liệu:', error);
        showToast('Không thể lưu dữ liệu. Vui lòng thử lại.', 'error');
    }
}

// Load dữ liệu từ localStorage (theo user)
function loadDataFromStorage() {
    try {
        if (!currentUser) {
            console.error('Chưa đăng nhập!');
            allSets = [];
            return;
        }
        
        // Load dữ liệu của user hiện tại
        const userSets = loadUserFlashcards();
        
        if (userSets && userSets.length > 0) {
            allSets = userSets;
            console.log('Đã load dữ liệu cho user:', currentUser.username);
        } else {
            // Nếu user mới, tạo dữ liệu mẫu
            createSampleData();
        }
    } catch (error) {
        console.error('Lỗi khi load dữ liệu:', error);
        createSampleData();
    }
}

// Tạo dữ liệu mẫu cho lần đầu sử dụng
function createSampleData() {
    const now = Date.now();
    allSets = [
        {
            id: 1,
            name: 'Từ vựng tiếng Anh cơ bản',
            description: 'Các từ vựng thông dụng hàng ngày',
            cards: [
                { term: 'Hello', definition: 'Xin chào' },
                { term: 'Goodbye', definition: 'Tạm biệt' },
                { term: 'Thank you', definition: 'Cảm ơn' },
                { term: 'Please', definition: 'Làm ơn' },
                { term: 'Sorry', definition: 'Xin lỗi' }
            ],
            isPublic: false,
            lastStudied: now - 2 * 60 * 60 * 1000, // 2 hours ago
            learnedCards: 2,
            currentCardIndex: 2,
            createdAt: now - 7 * 24 * 60 * 60 * 1000 // 1 week ago
        },
        {
            id: 2,
            name: 'Thuật ngữ lập trình Web',
            description: 'HTML, CSS, JavaScript cơ bản',
            cards: [
                { term: 'HTML', definition: 'Ngôn ngữ đánh dấu siêu văn bản' },
                { term: 'CSS', definition: 'Ngôn ngữ định dạng giao diện' },
                { term: 'JavaScript', definition: 'Ngôn ngữ lập trình web' },
                { term: 'DOM', definition: 'Document Object Model' },
                { term: 'API', definition: 'Application Programming Interface' }
            ],
            isPublic: true,
            lastStudied: null, // Chưa học
            learnedCards: 0,
            currentCardIndex: 0,
            createdAt: now - 3 * 24 * 60 * 60 * 1000 // 3 days ago
        }
    ];
    
    // Lưu dữ liệu mẫu
    saveDataToStorage();
    console.log('Đã tạo dữ liệu mẫu');
}

// ===== 3. HIỂN THỊ DANH SÁCH BỘ FLASHCARD =====
function renderSets() {
    const container = document.getElementById('sets-container');
    
    // Xóa nội dung cũ
    container.innerHTML = '';
    
    // Nếu không có bộ thẻ nào
    if (allSets.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">Chưa có bộ thẻ nào. Hãy tạo bộ thẻ đầu tiên!</p>';
        updateSidebarStats();
        return;
    }
    
    // Apply filter và sort
    let filteredSets = applyFilter(allSets);
    let sortedSets = applySort(filteredSets);
    
    // Tạo card cho mỗi bộ thẻ
    sortedSets.forEach(set => {
        const setCard = createSetCard(set);
        container.appendChild(setCard);
    });
    
    // Reinitialize Lucide icons for new elements
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Cập nhật stats trong sidebar
    updateSidebarStats();
}

// Cập nhật thống kê trong sidebar và header
function updateSidebarStats() {
    const totalSets = allSets.length;
    const totalCards = allSets.reduce((sum, set) => sum + set.cards.length, 0);
    
    // Update sidebar stats
    const totalSetsEl = document.getElementById('total-sets');
    if (totalSetsEl) {
        totalSetsEl.textContent = totalSets;
    }
    
    const totalCardsEl = document.getElementById('total-cards');
    if (totalCardsEl) {
        totalCardsEl.textContent = totalCards;
    }
    
    // Update header quick stats
    const headerSets = document.getElementById('header-sets-count');
    const headerCards = document.getElementById('header-cards-count');
    
    if (headerSets) headerSets.textContent = totalSets;
    if (headerCards) headerCards.textContent = totalCards;
}

// Tạo HTML cho mỗi set card
function createSetCard(set) {
    const card = document.createElement('div');
    card.className = 'set-card';
    
    // Privacy icon
    const privacyIcon = set.isPublic ? 'globe' : 'lock';
    const privacyTitle = set.isPublic ? 'Công khai' : 'Riêng tư';
    
    // Progress calculation
    const totalCards = set.cards.length;
    const learnedCards = set.learnedCards || 0;
    const progressPercent = totalCards > 0 ? Math.round((learnedCards / totalCards) * 100) : 0;
    
    // Last studied text
    const lastStudiedText = getRelativeTime(set.lastStudied);
    
    // Calculate due cards (giả lập - thẻ cần ôn tập hôm nay)
    // Logic: nếu đã học thì 30% số thẻ đã học có thể cần ôn lại
    const dueCards = set.lastStudied ? Math.max(1, Math.ceil(learnedCards * 0.3)) : 0;
    
    // Continue or Start button
    const hasProgress = set.currentCardIndex > 0 && set.currentCardIndex < totalCards;
    const learnButtonText = hasProgress ? 'Tiếp tục' : 'Học';
    const learnButtonIcon = hasProgress ? 'play-circle' : 'play';
    
    card.innerHTML = `
        <div class="set-card-header">
            <h3>${set.name}</h3>
            <span class="privacy-badge" title="${privacyTitle}">
                <i data-lucide="${privacyIcon}"></i>
            </span>
        </div>
        <p class="set-description">${set.description}</p>
        
        <div class="set-meta">
            <span class="card-count"><i data-lucide="layers"></i> ${totalCards} thẻ</span>
            ${lastStudiedText ? `<span class="last-studied"><i data-lucide="clock"></i> ${lastStudiedText}</span>` : '<span class="last-studied not-studied">Chưa học</span>'}
        </div>
        
        <div class="progress-section">
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progressPercent}%"></div>
            </div>
            <div class="progress-info">
                <span class="progress-text">${progressPercent}% đã thuộc</span>
                ${dueCards > 0 ? `<span class="due-cards"><i data-lucide="alert-circle"></i> Due: ${dueCards}</span>` : ''}
            </div>
        </div>
        
        <div class="set-actions">
            <button class="action-btn action-learn ${hasProgress ? 'action-continue' : ''}" data-id="${set.id}" title="${learnButtonText}">
                <i data-lucide="${learnButtonIcon}"></i> ${learnButtonText}
            </button>
            <button class="action-btn action-edit" data-id="${set.id}" title="Sửa">
                <i data-lucide="pencil"></i>
            </button>
            <button class="action-btn action-duplicate" data-id="${set.id}" title="Nhân bản">
                <i data-lucide="copy"></i>
            </button>
            <button class="action-btn action-share" data-id="${set.id}" title="Chia sẻ">
                <i data-lucide="share-2"></i>
            </button>
            <button class="action-btn action-privacy" data-id="${set.id}" title="Đổi quyền">
                <i data-lucide="${privacyIcon}"></i>
            </button>
            <button class="action-btn action-delete" data-id="${set.id}" title="Xóa">
                <i data-lucide="trash-2"></i>
            </button>
        </div>
    `;
    
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons({ icons: card.querySelectorAll('[data-lucide]') });
    }
    
    // Click vào card header để mở deck detail
    const header = card.querySelector('.set-card-header');
    header.addEventListener('click', function() {
        openDeckDetail(set.id);
    });
    
    // Action: Học
    card.querySelector('.action-learn').addEventListener('click', function(e) {
        e.stopPropagation();
        startStudying(set.id);
    });
    
    // Action: Sửa
    card.querySelector('.action-edit').addEventListener('click', function(e) {
        e.stopPropagation();
        editSet(set.id);
    });
    
    // Action: Nhân bản
    card.querySelector('.action-duplicate').addEventListener('click', function(e) {
        e.stopPropagation();
        duplicateSet(set.id);
    });
    
    // Action: Chia sẻ
    card.querySelector('.action-share').addEventListener('click', function(e) {
        e.stopPropagation();
        shareSet(set.id);
    });
    
    // Action: Đổi quyền
    card.querySelector('.action-privacy').addEventListener('click', function(e) {
        e.stopPropagation();
        toggleSetPrivacy(set.id);
    });
    
    // Action: Xóa
    card.querySelector('.action-delete').addEventListener('click', function(e) {
        e.stopPropagation();
        deleteSet(set.id);
    });
    
    return card;
}

// ===== 4. CHUYỂN ĐỔI MÀN HÌNH =====
function showScreen(screenName) {
    // Ẩn tất cả màn hình
    const allScreens = document.querySelectorAll('.screen');
    allScreens.forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Hiển thị màn hình được chọn
    const targetScreen = document.getElementById(screenName + '-screen');
    if (targetScreen) {
        targetScreen.classList.add('active');
        currentScreen = screenName;
        console.log('Đã chuyển sang màn hình:', screenName);
    }
    
    // Set data attribute cho #app để CSS có thể control hiển thị
    const appElement = document.getElementById('app');
    if (appElement) {
        appElement.setAttribute('data-current-screen', screenName);
    }
}

// ===== 5. XÓA BỘ FLASHCARD =====
let deletedSetBackup = null; // For undo

function deleteSet(setId) {
    // Tìm bộ thẻ
    const index = allSets.findIndex(set => set.id === setId);
    if (index === -1) return;
    
    const setToDelete = allSets[index];
    
    // Xác nhận trước khi xóa
    showConfirm(`Xóa bộ thẻ "${setToDelete.name}"?`, function() {
        // Backup for undo
        deletedSetBackup = { set: {...setToDelete, cards: [...setToDelete.cards]}, index: index };
        
        // Xóa khỏi mảng
        allSets.splice(index, 1);
        
        // Lưu lại
        saveDataToStorage();
        
        // Render lại
        renderSets();
        
        // Toast with undo
        showToastWithUndo('Đã xóa bộ thẻ!', function() {
            // Undo: thêm lại bộ thẻ
            if (deletedSetBackup) {
                allSets.splice(deletedSetBackup.index, 0, deletedSetBackup.set);
                saveDataToStorage();
                renderSets();
                showToast('Đã khôi phục bộ thẻ!', 'success');
                deletedSetBackup = null;
            }
        });
        
        console.log('Đã xóa bộ thẻ:', setId);
    });
}

// ===== 5.1 SỬA BỘ THẺ =====
function editSet(setId) {
    const set = allSets.find(s => s.id === setId);
    if (!set) return;
    
    // Mở màn hình edit và điền thông tin
    openEditScreen();
    
    document.getElementById('set-name').value = set.name;
    document.getElementById('set-description').value = set.description;
    document.getElementById('edit-title').textContent = 'Chỉnh sửa bộ thẻ';
    
    // Xóa các card editor cũ
    const container = document.getElementById('cards-editor');
    container.innerHTML = '';
    
    // Thêm các thẻ hiện có
    set.cards.forEach(card => {
        addCardEditor(card.term, card.definition, card.imageUrl || '');
    });
    
    // Đánh dấu đang edit
    document.getElementById('set-form').dataset.editId = setId;
    
    showToast('Đang sửa bộ thẻ...', 'info');
}

// ===== 5.2 NHÂN BẢN BỘ THẺ =====
function duplicateSet(setId) {
    const originalSet = allSets.find(s => s.id === setId);
    if (!originalSet) return;
    
    const newSet = {
        id: generateId(),
        name: originalSet.name + ' (bản sao)',
        description: originalSet.description,
        cards: originalSet.cards.map(c => ({...c})),
        isPublic: false
    };
    
    allSets.push(newSet);
    saveDataToStorage();
    renderSets();
    
    showToast(`Đã nhân bản "${originalSet.name}"!`, 'success');
}

// ===== 5.3 CHIA SẺ BỘ THẺ =====
function shareSet(setId) {
    const set = allSets.find(s => s.id === setId);
    if (!set) return;
    
    // Tạo link chia sẻ (giả lập)
    const shareLink = `${window.location.origin}${window.location.pathname}?set=${setId}`;
    
    // Copy to clipboard
    navigator.clipboard.writeText(shareLink).then(function() {
        showToast('Đã copy link chia sẻ!', 'success');
    }).catch(function() {
        showToast('Không thể copy link', 'error');
    });
}

// ===== 5.4 ĐỔI QUYỀN RIÊNG TƯ =====
function toggleSetPrivacy(setId) {
    const set = allSets.find(s => s.id === setId);
    if (!set) return;
    
    // Toggle privacy
    set.isPublic = !set.isPublic;
    
    saveDataToStorage();
    renderSets();
    
    const status = set.isPublic ? 'Công khai' : 'Riêng tư';
    showToast(`Đã chuyển sang ${status}`, 'info');
}

// ===== 6. GẮN SỰ KIỆN CHO CÁC NÚT =====
function attachEventListeners() {
    // Nút "Tạo bộ thẻ mới"
    const createBtn = document.getElementById('create-set-btn');
    if (createBtn) {
        createBtn.addEventListener('click', function() {
            openEditScreen();
        });
    }
    
    // Nút "Quay lại" từ màn Study
    const backToHomeBtn = document.getElementById('back-to-home');
    if (backToHomeBtn) {
        backToHomeBtn.addEventListener('click', function() {
            showScreen('home');
        });
    }
    
    // Nút "Quay lại học" từ màn Quiz
    const backToStudyBtn = document.getElementById('back-to-study');
    if (backToStudyBtn) {
        backToStudyBtn.addEventListener('click', function() {
            showScreen('study');
        });
    }
    
    // Sidebar navigation
    const sidebarCreate = document.getElementById('sidebar-create');
    if (sidebarCreate) {
        sidebarCreate.addEventListener('click', function(e) {
            e.preventDefault();
            openEditScreen();
        });
    }
    
    // Back from edit screen
    const backFromEdit = document.getElementById('back-from-edit');
    if (backFromEdit) {
        backFromEdit.addEventListener('click', function() {
            closeEditScreen();
        });
    }
    
    // Cancel edit button
    const cancelEdit = document.getElementById('cancel-edit');
    if (cancelEdit) {
        cancelEdit.addEventListener('click', function() {
            closeEditScreen();
        });
    }
    
    // Search functionality
    const searchBox = document.getElementById('search-box');
    if (searchBox) {
        searchBox.addEventListener('input', function(e) {
            const query = e.target.value.toLowerCase().trim();
            filterSets(query);
        });
    }
    
    // Sort select
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.value = currentSort;
        sortSelect.addEventListener('change', function(e) {
            currentSort = e.target.value;
            renderSets();
        });
    }
    
    // Filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        // Set active state
        if (btn.dataset.filter === currentFilter) {
            btn.classList.add('active');
        }
        
        btn.addEventListener('click', function() {
            // Remove active from all
            filterButtons.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            this.classList.add('active');
            // Update current filter
            currentFilter = this.dataset.filter;
            // Re-render
            renderSets();
        });
    });
    
    // Search box in navbar
    const searchInput = document.getElementById('search-box');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            filterSets(e.target.value);
        });
    }
    
    console.log('Đã gắn sự kiện cho buttons');
}

// ===== 8. TÌM KIẾM FLASHCARD SETS =====
function filterSets(query) {
    const container = document.getElementById('sets-container');
    
    if (!query) {
        // Nếu không có query, hiển thị tất cả (với filter và sort hiện tại)
        renderSets();
        return;
    }
    
    // Lọc sets theo query
    const filteredBySearch = allSets.filter(set => {
        const nameMatch = set.name.toLowerCase().includes(query);
        const descMatch = set.description.toLowerCase().includes(query);
        const cardsMatch = set.cards.some(card => 
            card.term.toLowerCase().includes(query) || 
            card.definition.toLowerCase().includes(query)
        );
        
        return nameMatch || descMatch || cardsMatch;
    });
    
    // Áp dụng filter và sort hiện tại
    let filtered = applyFilter(filteredBySearch);
    let sorted = applySort(filtered);
    
    // Xóa nội dung cũ
    container.innerHTML = '';
    
    // Nếu không tìm thấy
    if (sorted.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">Không tìm thấy kết quả nào!</p>';
        return;
    }
    
    // Hiển thị kết quả
    sorted.forEach(set => {
        const setCard = createSetCard(set);
        container.appendChild(setCard);
    });
    
    // Reinitialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// ===== 7. HIỂN THỊ MÀN HÌNH TẠO/SỬA BỘ THẺ =====
function openEditScreen() {
    showScreen('edit-set');
    
    // Gắn event listener cho nút "Thêm thẻ" NGAY LẬP TỨC
    const addCardBtn = document.getElementById('add-card-btn');
    if (addCardBtn) {
        addCardBtn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            addCardEditor();
            console.log('Đã thêm thẻ mới');
        };
        console.log('Đã gắn event cho nút Thêm thẻ');
    } else {
        console.error('Không tìm thấy nút add-card-btn');
    }
    
    // Reset form sau khi đã gắn event
    resetEditForm();
    
    // Initialize Lucide icons for new screen
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function closeEditScreen() {
    showScreen('home');
}

function resetEditForm() {
    document.getElementById('set-name').value = '';
    document.getElementById('set-description').value = '';
    document.getElementById('cards-editor').innerHTML = '';
    document.getElementById('edit-title').textContent = 'Tạo bộ thẻ mới';
    document.getElementById('set-form').dataset.editId = '';
    
    // Thêm 2 thẻ mẫu
    addCardEditor();
    addCardEditor();
}

// ===== 8. HELPER FUNCTIONS =====

// Thêm card editor vào form
function addCardEditor(termValue = '', definitionValue = '', imageUrl = '') {
    console.log('addCardEditor được gọi');
    const container = document.getElementById('cards-editor');
    if (!container) {
        console.error('KHÔNG TÌM THẤY cards-editor container!');
        return;
    }
    console.log('Tìm thấy container, đang thêm thẻ...');
    
    // Tính số thứ tự
    const cardNumber = container.children.length + 1;
    
    const cardEditor = document.createElement('div');
    cardEditor.className = 'card-editor-item';
    cardEditor.innerHTML = `
        <div class="card-number">${cardNumber}</div>
        <div class="card-inputs">
            <input type="text" class="card-term" placeholder="Thuật ngữ (Term)" value="${termValue}" required>
            <input type="text" class="card-definition" placeholder="Định nghĩa (Definition)" value="${definitionValue}" required>
        </div>
        <div class="card-image-preview ${imageUrl ? 'has-image' : ''}">
            ${imageUrl ? `<img src="${imageUrl}" alt="Card image">` : '<i data-lucide="image" class="no-image-icon"></i>'}
            <input type="file" class="image-upload-input" accept="image/*" style="display: none;">
        </div>
        <div class="card-actions">
            <button type="button" class="btn-upload-image" title="Thêm ảnh">
                <i data-lucide="image"></i>
            </button>
            <button type="button" class="remove-card-btn" title="Xóa thẻ">
                <i data-lucide="trash-2"></i>
            </button>
        </div>
    `;
    
    // Nút xóa thẻ
    const removeBtn = cardEditor.querySelector('.remove-card-btn');
    removeBtn.addEventListener('click', function() {
        cardEditor.remove();
        updateCardNumbers();
    });
    
    // Nút upload ảnh
    const uploadBtn = cardEditor.querySelector('.btn-upload-image');
    const fileInput = cardEditor.querySelector('.image-upload-input');
    const imagePreview = cardEditor.querySelector('.card-image-preview');
    
    uploadBtn.addEventListener('click', function() {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const imgUrl = event.target.result;
                imagePreview.innerHTML = `<img src="${imgUrl}" alt="Card image">`;
                imagePreview.classList.add('has-image');
                showToast('Đã thêm ảnh!', 'success');
            };
            reader.readAsDataURL(file);
        }
    });
    
    container.appendChild(cardEditor);
    
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Cập nhật số thứ tự của các thẻ
function updateCardNumbers() {
    const container = document.getElementById('cards-editor');
    if (!container) return;
    
    const cards = container.querySelectorAll('.card-editor-item');
    cards.forEach((card, index) => {
        const numberEl = card.querySelector('.card-number');
        if (numberEl) {
            numberEl.textContent = index + 1;
        }
    });
}

// Tạo ID ngẫu nhiên cho set mới
function generateId() {
    return Date.now(); // Sử dụng timestamp làm ID
}

// Log thông tin debug
function debugLog(message, data) {
    console.log(`[DEBUG] ${message}`, data);
}

// ===== 9. SORT & FILTER HELPERS =====

// Apply current filter to sets
function applyFilter(sets) {
    if (currentFilter === 'all') {
        return sets;
    }
    
    return sets.filter(set => {
        switch (currentFilter) {
            case 'studying':
                // Đang học: đã bắt đầu nhưng chưa hoàn thành
                return set.lastStudied && set.learnedCards < set.cards.length;
            case 'notstudy':
                // Chưa học: chưa từng học (lastStudied = null)
                return !set.lastStudied;
            case 'public':
                return set.isPublic === true;
            case 'private':
                return set.isPublic === false;
            default:
                return true;
        }
    });
}

// Apply current sort to sets
function applySort(sets) {
    const sortedSets = [...sets]; // Clone to avoid mutating original
    
    switch (currentSort) {
        case 'newest':
            // Mới nhất: sort by createdAt descending
            sortedSets.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            break;
        case 'recent':
            // Sửa gần đây: sort by lastStudied descending
            sortedSets.sort((a, b) => {
                const aTime = a.lastStudied || 0;
                const bTime = b.lastStudied || 0;
                return bTime - aTime;
            });
            break;
        case 'alpha':
            // A → Z: sort alphabetically by name
            sortedSets.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
            break;
        case 'mostcards':
            // Nhiều thẻ nhất: sort by card count descending
            sortedSets.sort((a, b) => b.cards.length - a.cards.length);
            break;
    }
    
    return sortedSets;
}
