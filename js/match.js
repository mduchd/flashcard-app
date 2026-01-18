/* ========================================
   MATCH.JS - MATCHING GAME (GHÉP THẺ)
   ======================================== */

// ===== BIẾN TOÀN CỤC =====
let matchCards = []; // Mảng các thẻ trong game
let selectedCard = null; // Thẻ đang được chọn
let matchedPairs = 0; // Số cặp đã ghép đúng
let totalPairs = 0; // Tổng số cặp
let matchTimer = null; // Timer
let matchSeconds = 0; // Số giây đã chơi
let isProcessing = false; // Đang xử lý click

// ===== 1. BẮT ĐẦU GAME =====
function startMatchGame(set) {
    if (!set || set.cards.length < 2) {
        showToast('Bộ thẻ cần có ít nhất 2 thẻ để chơi ghép thẻ!', 'warning');
        return;
    }
    
    // Reset
    matchCards = [];
    selectedCard = null;
    matchedPairs = 0;
    matchSeconds = 0;
    isProcessing = false;
    
    // Lấy tối đa 6 cặp (12 thẻ)
    const cardsToPick = Math.min(set.cards.length, 6);
    totalPairs = cardsToPick;
    
    // Tạo danh sách thẻ (terms và definitions riêng)
    const pickedCards = set.cards.slice(0, cardsToPick);
    
    pickedCards.forEach((card, index) => {
        // Thẻ term
        matchCards.push({
            id: `term-${index}`,
            pairId: index,
            type: 'term',
            content: card.term,
            matched: false
        });
        
        // Thẻ definition
        matchCards.push({
            id: `def-${index}`,
            pairId: index,
            type: 'definition',
            content: card.definition,
            matched: false
        });
    });
    
    // Xáo trộn
    matchCards.sort(() => Math.random() - 0.5);
    
    // Chuyển màn hình
    showScreen('match');
    
    // Hiển thị grid
    renderMatchGrid();
    
    // Cập nhật progress
    updateMatchProgress();
    
    // Ẩn kết quả
    document.getElementById('match-result').classList.add('hidden');
    document.getElementById('match-grid').classList.remove('hidden');
    
    // Bắt đầu timer
    startMatchTimer();
    
    console.log('Bắt đầu ghép thẻ với', totalPairs, 'cặp');
}

// ===== 2. RENDER GRID =====
function renderMatchGrid() {
    const grid = document.getElementById('match-grid');
    grid.innerHTML = '';
    
    matchCards.forEach(card => {
        const cardEl = document.createElement('div');
        cardEl.className = `match-card ${card.type}`;
        cardEl.dataset.id = card.id;
        cardEl.dataset.pairId = card.pairId;
        cardEl.innerHTML = `<span>${card.content}</span>`;
        
        cardEl.addEventListener('click', () => handleCardClick(card, cardEl));
        
        grid.appendChild(cardEl);
    });
}

// ===== 3. XỬ LÝ CLICK THẺ =====
function handleCardClick(card, cardEl) {
    // Không cho click nếu đang xử lý hoặc đã matched
    if (isProcessing || card.matched) return;
    
    // Không cho click lại thẻ đã chọn
    if (selectedCard && selectedCard.id === card.id) return;
    
    // Highlight thẻ được chọn
    cardEl.classList.add('selected');
    
    if (!selectedCard) {
        // Chọn thẻ đầu tiên
        selectedCard = card;
        selectedCard.element = cardEl;
    } else {
        // Chọn thẻ thứ 2 - kiểm tra match
        isProcessing = true;
        
        if (selectedCard.pairId === card.pairId && selectedCard.type !== card.type) {
            // Match đúng!
            matchedPairs++;
            
            // Đánh dấu đã matched
            selectedCard.matched = true;
            card.matched = true;
            
            // Style matched
            selectedCard.element.classList.add('matched');
            selectedCard.element.classList.remove('selected');
            cardEl.classList.add('matched');
            cardEl.classList.remove('selected');
            
            // Cập nhật progress
            updateMatchProgress();
            
            // Kiểm tra hoàn thành
            if (matchedPairs === totalPairs) {
                endMatchGame();
            }
            
            // Reset selection
            selectedCard = null;
            isProcessing = false;
        } else {
            // Match sai!
            selectedCard.element.classList.add('wrong');
            cardEl.classList.add('wrong');
            
            // Reset sau 0.5s
            setTimeout(() => {
                selectedCard.element.classList.remove('selected', 'wrong');
                cardEl.classList.remove('selected', 'wrong');
                selectedCard = null;
                isProcessing = false;
            }, 500);
        }
    }
}

// ===== 4. TIMER =====
function startMatchTimer() {
    // Clear timer cũ nếu có
    if (matchTimer) {
        clearInterval(matchTimer);
    }
    
    matchSeconds = 0;
    updateTimerDisplay();
    
    matchTimer = setInterval(() => {
        matchSeconds++;
        updateTimerDisplay();
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(matchSeconds / 60);
    const seconds = matchSeconds % 60;
    const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    const timerEl = document.getElementById('match-timer');
    if (timerEl) {
        timerEl.textContent = display;
    }
}

function stopMatchTimer() {
    if (matchTimer) {
        clearInterval(matchTimer);
        matchTimer = null;
    }
}

// ===== 5. CẬP NHẬT PROGRESS =====
function updateMatchProgress() {
    const progressEl = document.getElementById('match-progress');
    if (progressEl) {
        progressEl.textContent = `${matchedPairs}/${totalPairs}`;
    }
}

// ===== 6. KẾT THÚC GAME =====
function endMatchGame() {
    stopMatchTimer();
    
    // Hiển thị kết quả
    setTimeout(() => {
        document.getElementById('match-grid').classList.add('hidden');
        
        const resultEl = document.getElementById('match-result');
        resultEl.classList.remove('hidden');
        
        // Hiển thị thời gian
        const minutes = Math.floor(matchSeconds / 60);
        const seconds = matchSeconds % 60;
        const timeDisplay = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        document.getElementById('match-time-result').textContent = `Thời gian: ${timeDisplay}`;
        
        // Update streak
        if (typeof updateStreak === 'function') {
            updateStreak();
        }
        
        console.log('Hoàn thành ghép thẻ trong', matchSeconds, 'giây');
    }, 500);
}

// ===== 7. CHƠI LẠI =====
function retryMatchGame() {
    if (currentSet) {
        startMatchGame(currentSet);
    }
}

// ===== 8. GẮN SỰ KIỆN =====
document.addEventListener('DOMContentLoaded', function() {
    
    // Nút "Ghép thẻ" trong màn study
    const startMatchBtn = document.getElementById('start-match');
    if (startMatchBtn) {
        startMatchBtn.addEventListener('click', function() {
            if (currentSet) {
                startMatchGame(currentSet);
            }
        });
    }
    
    // Nút quay lại từ match
    const backFromMatch = document.getElementById('back-from-match');
    if (backFromMatch) {
        backFromMatch.addEventListener('click', function() {
            stopMatchTimer();
            showScreen('study');
        });
    }
    
    // Nút chơi lại
    const retryMatchBtn = document.getElementById('retry-match');
    if (retryMatchBtn) {
        retryMatchBtn.addEventListener('click', retryMatchGame);
    }
    
    console.log('Match.js đã sẵn sàng!');
});
