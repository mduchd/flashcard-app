/* ========================================
   FLASHCARD.JS - QUẢN LÝ FLASHCARD VÀ SETS
   ======================================== */

// ===== BIẾN TOÀN CỤC =====
let currentSetId = null; // ID của bộ thẻ đang học
let currentCardIndex = 0; // Index thẻ hiện tại
let currentSet = null; // Bộ thẻ hiện tại
let cardMastery = {}; // Track mastery: { cardIndex: 'know' | 'dontknow' }
let starredCards = new Set(); // Set of starred card indices

// ===== 1. BẮT ĐẦU HỌC MỘT BỘ THẺ =====
function startStudying(setId) {
    // Tìm bộ thẻ theo ID
    currentSet = allSets.find(set => set.id === setId);
    
    if (!currentSet) {
        showToast('Không tìm thấy bộ thẻ!', 'error');
        return;
    }
    
    if (currentSet.cards.length === 0) {
        showToast('Bộ thẻ này chưa có thẻ nào!', 'warning');
        return;
    }
    
    // Lưu lại ID
    currentSetId = setId;
    currentCardIndex = 0;
    
    // Chuyển sang màn hình học
    showScreen('study');
    
    // Hiển thị tiêu đề
    document.getElementById('study-title').textContent = currentSet.name;
    
    // Hiển thị thẻ đầu tiên
    displayCard(0);
    
    // Load card progress
    loadCardProgress();
    
    console.log('Bắt đầu học bộ:', currentSet.name);
}

// ===== 2. HIỂN THỊ FLASHCARD =====
function displayCard(index) {
    // Kiểm tra index hợp lệ
    if (index < 0 || index >= currentSet.cards.length) {
        return;
    }
    
    currentCardIndex = index;
    const card = currentSet.cards[index];
    
    // Cập nhật nội dung thẻ
    document.getElementById('card-term').textContent = card.term;
    document.getElementById('card-definition').textContent = card.definition;
    
    // Cập nhật progress
    const progress = document.getElementById('card-progress');
    progress.textContent = `${index + 1} / ${currentSet.cards.length}`;
    
    // Reset trạng thái lật (về mặt trước)
    const flashcard = document.getElementById('flashcard');
    flashcard.classList.remove('flipped');
    
    // Track progress - save to set
    currentSet.lastStudied = Date.now();
    currentSet.currentCardIndex = index;
    
    // Update learnedCards if this is the furthest we've gone
    if (index + 1 > (currentSet.learnedCards || 0)) {
        currentSet.learnedCards = index + 1;
    }
    
    // Save to storage
    saveDataToStorage();
    
    console.log(`Hiển thị thẻ ${index + 1}:`, card);
}

// ===== 3. LẬT THẺ (FLIP CARD) =====
function flipCard() {
    const flashcard = document.getElementById('flashcard');
    
    // Toggle class 'flipped'
    flashcard.classList.toggle('flipped');
    
    console.log('Đã lật thẻ');
}

// ===== 4. ĐIỀU HƯỚNG GIỮA CÁC THẺ =====
function nextCard() {
    if (currentCardIndex < currentSet.cards.length - 1) {
        const flashcard = document.getElementById('flashcard');
        flashcard.classList.add('slide-left');
        
        setTimeout(() => {
            flashcard.classList.remove('slide-left', 'flipped');
            displayCard(currentCardIndex + 1);
            flashcard.classList.add('slide-in');
            setTimeout(() => flashcard.classList.remove('slide-in'), 250);
        }, 200);
    } else {
        // Đã hết thẻ - user đã học xong
        showToast('Bạn đã hoàn thành bộ thẻ này!', 'success');
        
        // Update streak
        if (typeof updateStreak === 'function') {
            updateStreak();
        }
    }
}

function previousCard() {
    if (currentCardIndex > 0) {
        const flashcard = document.getElementById('flashcard');
        flashcard.classList.add('slide-right');
        
        setTimeout(() => {
            flashcard.classList.remove('slide-right', 'flipped');
            displayCard(currentCardIndex - 1);
            flashcard.classList.add('slide-in');
            setTimeout(() => flashcard.classList.remove('slide-in'), 250);
        }, 200);
    } else {
        // Đã là thẻ đầu tiên
        showToast('Đây là thẻ đầu tiên!', 'info');
    }
}

// ===== 4.5 TRỘN THẺ (SHUFFLE) =====
function shuffleCards() {
    if (!currentSet || currentSet.cards.length < 2) {
        showToast('Cần ít nhất 2 thẻ để trộn!', 'warning');
        return;
    }
    
    // Fisher-Yates shuffle algorithm
    const cards = currentSet.cards;
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    
    // Reset về thẻ đầu tiên
    currentCardIndex = 0;
    displayCard(0);
    
    showToast('Đã trộn thẻ!', 'success');
    console.log('Đã trộn thẻ');
}

// ===== 4.6 MASTERY TRACKING =====
function markAsKnow() {
    if (!currentSet || currentCardIndex >= currentSet.cards.length) return;
    
    cardMastery[currentCardIndex] = 'know';
    saveCardProgress();
    updateMasteryDisplay();
    
    // Update daily goal
    if (typeof updateDailyGoalProgress === 'function') {
        updateDailyGoalProgress(1);
    }
    
    showToast('Đã đánh dấu "Đã thuộc"', 'success');
    
    // Auto next
    setTimeout(() => nextCard(), 300);
}

function markAsDontKnow() {
    if (!currentSet || currentCardIndex >= currentSet.cards.length) return;
    
    cardMastery[currentCardIndex] = 'dontknow';
    saveCardProgress();
    updateMasteryDisplay();
    
    showToast('Đã đánh dấu "Chưa thuộc"', 'info');
    
    // Auto next
    setTimeout(() => nextCard(), 300);
}

function toggleStar() {
    if (!currentSet || currentCardIndex >= currentSet.cards.length) return;
    
    if (starredCards.has(currentCardIndex)) {
        starredCards.delete(currentCardIndex);
        showToast('Đã bỏ đánh dấu sao', 'info');
    } else {
        starredCards.add(currentCardIndex);
        showToast('Đã đánh dấu sao', 'success');
    }
    
    saveCardProgress();
    updateStarDisplay();
}

function updateMasteryDisplay() {
    const knowCount = Object.values(cardMastery).filter(v => v === 'know').length;
    const dontKnowCount = Object.values(cardMastery).filter(v => v === 'dontknow').length;
    const total = currentSet.cards.length;
    
    const masteryEl = document.getElementById('mastery-progress');
    if (masteryEl) {
        masteryEl.textContent = `✓ ${knowCount} | ✗ ${dontKnowCount} / ${total}`;
    }
}

function updateStarDisplay() {
    const starBtn = document.getElementById('star-btn');
    if (starBtn) {
        if (starredCards.has(currentCardIndex)) {
            starBtn.classList.add('starred');
        } else {
            starBtn.classList.remove('starred');
        }
    }
}

function saveCardProgress() {
    if (!currentSet) return;
    
    // Save to set object
    currentSet.cardMastery = cardMastery;
    currentSet.starredCards = Array.from(starredCards);
    
    // Update in allSets
    const setIndex = allSets.findIndex(s => s.id === currentSetId);
    if (setIndex !== -1) {
        allSets[setIndex] = currentSet;
    }
    
    saveDataToStorage();
}

function loadCardProgress() {
    if (!currentSet) return;
    
    // Load from set object
    cardMastery = currentSet.cardMastery || {};
    starredCards = new Set(currentSet.starredCards || []);
    
    updateMasteryDisplay();
    updateStarDisplay();
}


// ===== 5. MODAL - TẠO/SỬA BỘ THẺ =====

// Thêm trường nhập thẻ trong modal
function addCardEditor() {
    const container = document.getElementById('cards-editor');
    const cardIndex = container.children.length;
    
    const cardEditor = document.createElement('div');
    cardEditor.className = 'card-editor-item';
    cardEditor.innerHTML = `
        <input type="text" class="card-term" placeholder="Thuật ngữ (Term)" required>
        <input type="text" class="card-definition" placeholder="Định nghĩa (Definition)" required>
        <button type="button" class="remove-card">Xóa thẻ này</button>
    `;
    
    // Nút xóa thẻ
    const removeBtn = cardEditor.querySelector('.remove-card');
    removeBtn.addEventListener('click', function() {
        cardEditor.remove();
    });
    
    container.appendChild(cardEditor);
}

// Lưu bộ thẻ từ modal
function saveSetFromModal() {
    // Lấy dữ liệu từ form
    const name = document.getElementById('set-name').value.trim();
    const description = document.getElementById('set-description').value.trim();
    
    // Validate
    if (!name) {
        showToast('Vui lòng nhập tên bộ thẻ!', 'warning');
        return;
    }
    
    // Lấy tất cả các thẻ
    const cardEditors = document.querySelectorAll('.card-editor-item');
    const cards = [];
    
    cardEditors.forEach(editor => {
        const term = editor.querySelector('.card-term').value.trim();
        const definition = editor.querySelector('.card-definition').value.trim();
        
        if (term && definition) {
            cards.push({ term, definition });
        }
    });
    
    // Phải có ít nhất 1 thẻ
    if (cards.length === 0) {
        showToast('Vui lòng thêm ít nhất 1 thẻ!', 'warning');
        return;
    }
    
    // Tạo bộ thẻ mới
    const newSet = {
        id: generateId(),
        name: name,
        description: description || 'Không có mô tả',
        cards: cards
    };
    
    // Thêm vào mảng
    allSets.push(newSet);
    
    // Lưu vào localStorage
    saveDataToStorage();
    
    // Render lại
    renderSets();
    
    // Đóng modal
    closeModal();
    
    console.log('Đã tạo bộ thẻ mới:', newSet);
    showToast(`Đã tạo bộ "${name}" với ${cards.length} thẻ!`, 'success');
}

// ===== 6. GẮN SỰ KIỆN =====
document.addEventListener('DOMContentLoaded', function() {
    
    // Nút lật thẻ
    const flipBtn = document.getElementById('flip-card');
    if (flipBtn) {
        flipBtn.addEventListener('click', flipCard);
    }
    
    // Click vào thẻ để lật
    const flashcardElement = document.getElementById('flashcard');
    if (flashcardElement) {
        flashcardElement.addEventListener('click', flipCard);
        // Thêm cursor pointer để cho biết có thể click
        flashcardElement.style.cursor = 'pointer';
    }
    
    // Nút thẻ trước
    const prevBtn = document.getElementById('prev-card');
    if (prevBtn) {
        prevBtn.addEventListener('click', previousCard);
    }
    
    // Nút thẻ sau
    const nextBtn = document.getElementById('next-card');
    if (nextBtn) {
        nextBtn.addEventListener('click', nextCard);
    }
    
    // Phím tắt
    document.addEventListener('keydown', function(e) {
        // Chỉ hoạt động khi đang ở màn study
        if (currentScreen !== 'study') return;
        
        if (e.key === 'ArrowLeft') {
            previousCard();
        } else if (e.key === 'ArrowRight') {
            nextCard();
        } else if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            flipCard();
        }
    });
    
    // Nút "Thêm thẻ" trong modal
    const addCardBtn = document.getElementById('add-card-btn');
    if (addCardBtn) {
        addCardBtn.addEventListener('click', addCardEditor);
    }
    
    // Submit form
    const setForm = document.getElementById('set-form');
    if (setForm) {
        setForm.addEventListener('submit', function(e) {
            e.preventDefault(); // Ngăn form reload trang
            saveSetFromModal();
        });
    }
    
    // Đóng modal
    const closeButtons = document.querySelectorAll('.close');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    
    // Click bên ngoài modal để đóng
    const modal = document.getElementById('modal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
    
    // Nút "Làm Quiz"
    const startQuizBtn = document.getElementById('start-quiz');
    if (startQuizBtn) {
        startQuizBtn.addEventListener('click', function() {
            if (currentSet) {
                startQuiz(currentSet);
            }
        });
    }
    
    // Nút "Trộn thẻ"
    const shuffleBtn = document.getElementById('shuffle-cards');
    if (shuffleBtn) {
        shuffleBtn.addEventListener('click', shuffleCards);
    }
    
    // Nút "Star"
    const starBtn = document.getElementById('star-btn');
    if (starBtn) {
        starBtn.addEventListener('click', toggleStar);
    }
    
    // Nút "I know"
    const knowBtn = document.getElementById('know-btn');
    if (knowBtn) {
        knowBtn.addEventListener('click', markAsKnow);
    }
    
    // Nút "I don't know"
    const dontKnowBtn = document.getElementById('dont-know-btn');
    if (dontKnowBtn) {
        dontKnowBtn.addEventListener('click', markAsDontKnow);
    }
    
    console.log('Flashcard.js đã sẵn sàng!');
});
