# FLASHCARD APP - ROADMAP HOÀN THIỆN CÁC CHẾ ĐỘ HỌC

## 📊 HIỆN TRẠNG ĐÃ CÓ

### ✅ Hoàn Thiện:
1. **Flashcards Mode** - Basic (flashcard.js)
   - Flip, shuffle, next/prev
   - Progress tracking
   - Keyboard shortcuts
   
2. **Quiz Mode** - MCQ (quiz.js)
   - Multiple choice questions
   - Score tracking & results
   
3. **Match Game** (match.js)
   - Timer-based matching
   - Pair matching logic
   
4. **Streak System** (streak.js)
   - Daily streak tracking
   - Milestone notifications

## 🚀 CẦN BỔ SUNG

### 1. Nâng cấp Flashcards Mode
**File: flashcard.js**

Thêm:
```javascript
// Track card mastery
let cardMastery = {}; // { cardIndex: 'know' | 'dontknow' | null }
let starredCards = new Set(); // Set of starred card indices

// Hàm đánh dấu "I know"
function markAsKnow() {
    cardMastery[currentCardIndex] = 'know';
    nextCard();
    updateMasteryProgress();
}

// Hàm đánh dấu "I don't know"
function markAsDontKnow() {
    cardMastery[currentCardIndex] = 'dontknow';
    nextCard();
    updateMasteryProgress();
}

// Hàm star/unstar thẻ
function toggleStar() {
    if (starredCards.has(currentCardIndex)) {
        starredCards.delete(currentCardIndex);
    } else {
        starredCards.add(currentCardIndex);
    }
    updateStarDisplay();
}
```

**HTML cần thêm:**
```html
<div class="mastery-buttons">
    <button id="dont-know-btn" class="btn btn-danger">
        <i data-lucide="x-circle"></i> I don't know
    </button>
    <button id="know-btn" class="btn btn-success">
        <i data-lucide="check-circle"></i> I know
    </button>
</div>
<button id="star-btn" class="btn btn-secondary star-btn">
    <i data-lucide="star"></i>
</button>
```

### 2. Learn Mode (SRS - Spaced Repetition)
**File mới: learn.js**

```javascript
// SRS Algorithm - Leitner System simplified
const BOXES = 5; // 5 hộp học
let cardBoxes = {}; // { cardIndex: boxNumber }
let reviewSchedule = {};

function startLearnMode(set) {
    // Initialize cards in box 1
    set.cards.forEach((card, i) => {
        if (!cardBoxes[i]) cardBoxes[i] = 1;
    });
    
    // Get due cards
    const dueCards = getDueCards();
    if (dueCards.length === 0) {
        showToast('Chưa có thẻ nào cần ôn!', 'info');
        return;
    }
    
    // Start adaptive quiz
    showScreen('learn');
    displayLearnCard(dueCards[0]);
}

function getDueCards() {
    const now = Date.now();
    return currentSet.cards.filter((card, i) => {
        const schedule = reviewSchedule[i];
        if (!schedule) return true; // new card
        return schedule.nextReview <= now;
    });
}

function answerLearnCard(isCorrect) {
    const cardIndex = currentLearnCardIndex;
    
    if (isCorrect) {
        // Move to next box
        cardBoxes[cardIndex] = Math.min(BOXES, cardBoxes[cardIndex] + 1);
        // Schedule next review
        const days = Math.pow(2, cardBoxes[cardIndex] - 1); // 1, 2, 4, 8, 16 days
        reviewSchedule[cardIndex] = {
            nextReview: Date.now() + (days * 24 * 60 * 60 * 1000)
        };
    } else {
        // Back to box 1
        cardBoxes[cardIndex] = 1;
        reviewSchedule[cardIndex] = {
            nextReview: Date.now() + (60 * 60 * 1000) // 1 hour
        };
    }
    
    saveLearnData();
    nextLearnCard();
}
```

### 3. Typing Test Mode
**File mới: typing-test.js**

```javascript
function startTypingTest(set) {
    showScreen('typing-test');
    currentTypingIndex = 0;
    typingScore = 0;
    displayTypingQuestion();
}

function displayTypingQuestion() {
    const card = currentSet.cards[currentTypingIndex];
    document.getElementById('typing-question').textContent = card.term;
    document.getElementById('typing-input').value = '';
    document.getElementById('typing-input').focus();
}

function checkTypingAnswer() {
    const input = document.getElementById('typing-input').value.trim();
    const correct = currentSet.cards[currentTypingIndex].definition;
    
    // Check similarity (allow minor typos)
    const similarity = calculateSimilarity(input, correct);
    
    if (similarity > 0.8) {
        typingScore++;
        showToast('Chính xác!', 'success');
    } else {
        showToast(`Đáp án đúng: ${correct}`, 'error');
    }
    
    currentTypingIndex++;
    if (currentTypingIndex < currentSet.cards.length) {
        displayTypingQuestion();
    } else {
        showTypingResults();
    }
}

// Levenshtein distance for similarity
function calculateSimilarity(s1, s2) {
    // Implementation here...
}
```

### 4. Daily Goal System
**File: streak.js - Cập nhật**

```javascript
// Thêm vào streak.js
function setDailyGoal(cards) {
    const goal = {
        targetCards: cards,
        completedCards: 0,
        date: getDateString(new Date())
    };
    saveDailyGoal(goal);
}

function updateDailyGoalProgress() {
    const goal = getDailyGoal();
    if (!goal) return;
    
    goal.completedCards++;
    saveDailyGoal(goal);
    
    if (goal.completedCards >= goal.targetCards) {
        showToast('🎉 Hoàn thành mục tiêu hôm nay!', 'success');
        updateStreak(); // Bonus: update streak khi hoàn thành goal
    }
    
    updateGoalDisplay();
}

function updateGoalDisplay() {
    const goal = getDailyGoal();
    const display = document.getElementById('goal-progress');
    if (display && goal) {
        display.textContent = `${goal.completedCards}/${goal.targetCards}`;
        
        const percent = (goal.completedCards / goal.targetCards) * 100;
        document.getElementById('goal-bar').style.width = `${percent}%`;
    }
}
```

### 5. Spell/Listening (TTS)
**File mới: spell-mode.js**

```javascript
function startSpellMode(set) {
    if (!('speechSynthesis' in window)) {
        showToast('Trình duyệt không hỗ trợ TTS!', 'error');
        return;
    }
    
    showScreen('spell-mode');
    displaySpellCard();
}

function displaySpellCard() {
    const card = currentSet.cards[currentSpellIndex];
    
    // Speak the definition
    const utterance = new SpeechSynthesisUtterance(card.definition);
    utterance.lang = currentSet.settings?.defLang || 'en-US';
    speechSynthesis.speak(utterance);
    
    // User types the term
    document.getElementById('spell-input').value = '';
    document.getElementById('spell-input').focus();
}

function checkSpelling() {
    const typed = document.getElementById('spell-input').value.trim();
    const correct = currentSet.cards[currentSpellIndex].term;
    
    if (typed.toLowerCase() === correct.toLowerCase()) {
        showToast('Chính xác!', 'success');
        spellScore++;
    } else {
        showToast(`Đáp án đúng: ${correct}`, 'error');
    }
    
    nextSpellCard();
}

// Replay audio
function replayAudio() {
    displaySpellCard();
}
```

## 📝 HTML CẦN THÊM

### Study Screen - Mastery Buttons
```html
<div class="mastery-controls">
    <button id="star-btn" class="btn btn-icon">
        <i data-lucide="star"></i>
    </button>
    <button id="dont-know-btn" class="btn btn-danger">
        <i data-lucide="x-circle"></i> Chưa thuộc
    </button>
    <button id="know-btn" class="btn btn-success">
        <i data-lucide="check-circle"></i> Đã thuộc
    </button>
</div>
```

### Learn Mode Screen
```html
<div id="learn-screen" class="screen">
    <div class="learn-header">
        <h2>Learn Mode (SRS)</h2>
        <p>Học thích ứng với hệ thống lặp lại c ách quãng</p>
    </div>
    <div class="learn-card">
        <div class="learn-question" id="learn-question"></div>
        <input type="text" id="learn-answer" placeholder="Nhập câu trả lời...">
    </div>
    <div class="learn-controls">
        <button id="learn-submit" class="btn btn-primary">Kiểm tra</button>
    </div>
</div>
```

### Typing Test Screen
```html
<div id="typing-test-screen" class="screen">
    <h2>Typing Test</h2>
    <div class="typing-question" id="typing-question"></div>
    <input type="text" id="typing-input" class="typing-input" placeholder="Gõ đáp án...">
    <button id="typing-submit" class="btn btn-primary">Kiểm tra</button>
</div>
```

### Daily Goal Widget
```html
<div class="daily-goal-widget">
    <h4>Mục tiêu hôm nay</h4>
    <div class="goal-progress-bar">
        <div id="goal-bar" class="goal-bar-fill"></div>
    </div>
    <p id="goal-progress">0/20 thẻ</p>
    <button id="set-goal-btn" class="btn btn-sm">Đặt mục tiêu</button>
</div>
```

## 🎨 CSS CẦN THÊM

```css
/* Mastery Buttons */
.mastery-controls {
    display: flex;
    gap: 12px;
    justify-content: center;
    margin-top: 20px;
}

.star-btn.starred {
    color: #fbbf24;
}

/* Learn Mode */
.learn-card {
    background: var(--bg-secondary);
    padding: 40px;
    border-radius: 16px;
    text-align: center;
}

.learn-question {
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 24px;
}

/* Typing Test */
.typing-input {
    width: 100%;
    padding: 16px;
    font-size: 1.2rem;
    border-radius: 8px;
    border: 2px solid var(--border-color);
}

/* Daily Goal */
.goal-progress-bar {
    width: 100%;
    height: 8px;
    background: var(--bg-tertiary);
    border-radius: 4px;
    overflow: hidden;
}

.goal-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #10b981, #059669);
    transition: width 0.3s ease;
}
```

## 🔗 LIÊN KẾT FILES

Trong `index.html`, thêm:
```html
<script src="js/learn.js"></script>
<script src="js/typing-test.js"></script>
<script src="js/spell-mode.js"></script>
```

## ✅ CHECKLIST HOÀN THÀNH

- [ ] Thêm "I know / I don't know" buttons
- [ ] Thêm Star/Bookmark functionality
- [ ] Tạo Learn Mode (SRS)
- [ ] Tạo Typing Test Mode
- [ ] Triển khai Daily Goal logic
- [ ] Thêm Spell/Listening với TTS
- [ ] Cập nhật UI cho tất cả modes
- [ ] Test tất cả các tính năng
- [ ] Responsive cho mobile

## 💡 PRIORITY

1. **High Priority**: I know/Don't know + Star (nhanh, dễ)
2. **High Priority**: Daily Goal logic
3. **Medium Priority**: Learn Mode (SRS)
4. **Medium Priority**: Typing Test
5. **Low Priority**: Spell/Listening (TTS)

## 🎯 KẾT LUẬN

Với roadmap này, app sẽ có đầy đủ tính năng như Quizlet. Bắt đầu từ các tính năng đơn giản trước (Star, I know/Don't know), sau đó triển khai các mode phức tạp hơn (SRS, Typing).
