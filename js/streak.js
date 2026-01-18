/* ========================================
   STREAK.JS - STUDY STREAK SYSTEM
   ======================================== */

// ===== 1. GET STREAK DATA =====
function getStreakData() {
    if (!currentUser) return null;
    
    const streakKey = `streak_${currentUser.id}`;
    const data = localStorage.getItem(streakKey);
    
    if (!data) {
        return {
            currentStreak: 0,
            longestStreak: 0,
            lastStudyDate: null
        };
    }
    
    return JSON.parse(data);
}

// ===== 2. SAVE STREAK DATA =====
function saveStreakData(streakData) {
    if (!currentUser) return;
    
    const streakKey = `streak_${currentUser.id}`;
    localStorage.setItem(streakKey, JSON.stringify(streakData));
}

// ===== 3. UPDATE STREAK =====
function updateStreak() {
    if (!currentUser) return;
    
    const streakData = getStreakData();
    const today = getDateString(new Date());
    
    // Nếu chưa học hôm nay
    if (streakData.lastStudyDate !== today) {
        const yesterday = getDateString(getYesterday());
        
        if (streakData.lastStudyDate === yesterday) {
            // Học liên tục -> +1 streak
            streakData.currentStreak++;
        } else if (streakData.lastStudyDate === null || streakData.lastStudyDate === '') {
            // Lần đầu học -> streak = 1
            streakData.currentStreak = 1;
        } else {
            // Bỏ học -> reset về 1
            streakData.currentStreak = 1;
        }
        
        // Update longest streak
        if (streakData.currentStreak > streakData.longestStreak) {
            streakData.longestStreak = streakData.currentStreak;
        }
        
        // Update last study date
        streakData.lastStudyDate = today;
        
        // Save
        saveStreakData(streakData);
        
        // Update UI
        updateStreakDisplay();
        
        // Show notification nếu streak cao
        if (streakData.currentStreak > 1 && streakData.currentStreak % 7 === 0) {
            showStreakMilestone(streakData.currentStreak);
        }
    }
}

// ===== 4. CHECK STREAK STATUS =====
function checkStreakStatus() {
    if (!currentUser) return;
    
    const streakData = getStreakData();
    const today = getDateString(new Date());
    const yesterday = getDateString(getYesterday());
    
    // Nếu lastStudyDate không phải hôm qua hay hôm nay -> đã mất streak
    if (streakData.lastStudyDate !== today && streakData.lastStudyDate !== yesterday) {
        if (streakData.currentStreak > 0) {
            // Reset streak
            streakData.currentStreak = 0;
            saveStreakData(streakData);
        }
    }
    
    updateStreakDisplay();
}

// ===== 5. UPDATE STREAK DISPLAY =====
function updateStreakDisplay() {
    const streakData = getStreakData();
    const streakCountEl = document.getElementById('streak-count');
    const streakBadge = document.getElementById('streak-badge');
    
    if (streakCountEl) {
        streakCountEl.textContent = streakData.currentStreak;
    }
    
    if (!streakBadge) return;
    
    // Remove all classes first
    streakBadge.classList.remove('active', 'streak-legendary', 'streak-high', 'streak-medium');
    
    // If streak is 0, keep it gray (no active class)
    if (streakData.currentStreak === 0) {
        return;
    }
    
    // Add active class for any streak > 0
    streakBadge.classList.add('active');
    
    // Add visual feedback for high streaks
    if (streakData.currentStreak >= 30) {
        streakBadge.classList.add('streak-legendary');
    } else if (streakData.currentStreak >= 14) {
        streakBadge.classList.add('streak-high');
    } else if (streakData.currentStreak >= 7) {
        streakBadge.classList.add('streak-medium');
    }
}

// ===== 6. SHOW MILESTONE =====
function showStreakMilestone(streak) {
    const message = `🎉 Tuyệt vời! Bạn đã học ${streak} ngày liên tục!`;
    
    // Tạo notification element
    const notification = document.createElement('div');
    notification.className = 'streak-notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Show animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ===== 7. HELPER FUNCTIONS =====
function getDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getYesterday() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday;
}

// ===== 8. INIT ON LOAD =====
document.addEventListener('DOMContentLoaded', function() {
    // Check streak status on load
    if (currentUser) {
        setTimeout(() => {
            checkStreakStatus();
            loadDailyGoal();
        }, 500);
    }
    
    console.log('Streak system initialized');
});

// ===== 9. DAILY GOAL SYSTEM =====
function getDailyGoal() {
    if (!currentUser) return null;
    
    const goalKey = `dailyGoal_${currentUser.id}`;
    const data = localStorage.getItem(goalKey);
    
    if (!data) return null;
    
    const goal = JSON.parse(data);
    const today = getDateString(new Date());
    
    // Reset if it's a new day
    if (goal.date !== today) {
        return {
            date: today,
            targetCards: goal.targetCards || 20,
            completedCards: 0,
            completed: false
        };
    }
    
    return goal;
}

function saveDailyGoal(goal) {
    if (!currentUser) return;
    
    const goalKey = `dailyGoal_${currentUser.id}`;
    localStorage.setItem(goalKey, JSON.stringify(goal));
    updateGoalDisplay();
}

function setDailyGoal(targetCards) {
    if (!currentUser) return;
    
    const today = getDateString(new Date());
    const goal = {
        date: today,
        targetCards: parseInt(targetCards),
        completedCards: 0,
        completed: false
    };
    
    saveDailyGoal(goal);
    showToast(`Đã đặt mục tiêu: ${targetCards} thẻ/ngày`, 'success');
}

function updateDailyGoalProgress(cardsStudied = 1) {
    if (!currentUser) return;
    
    let goal = getDailyGoal();
    if (!goal) {
        // Create default goal if none exists
        goal = {
            date: getDateString(new Date()),
            targetCards: 20,
            completedCards: 0,
            completed: false
        };
    }
    
    goal.completedCards += cardsStudied;
    
    // Check if goal completed
    if (!goal.completed && goal.completedCards >= goal.targetCards) {
        goal.completed = true;
        saveDailyGoal(goal);
        celebrateGoalCompletion();
    } else {
        saveDailyGoal(goal);
    }
}

function loadDailyGoal() {
    const goal = getDailyGoal();
    if (goal) {
        updateGoalDisplay();
    } else {
        // Set default goal
        setDailyGoal(20);
    }
}

function updateGoalDisplay() {
    const goal = getDailyGoal();
    if (!goal) return;
    
    // Update progress text
    const progressText = document.getElementById('goal-progress-text');
    if (progressText) {
        progressText.textContent = `${goal.completedCards}/${goal.targetCards}`;
    }
    
    // Update progress bar
    const progressBar = document.getElementById('goal-bar-fill');
    if (progressBar) {
        const percent = Math.min((goal.completedCards / goal.targetCards) * 100, 100);
        progressBar.style.width = `${percent}%`;
        
        // Change color when completed
        if (goal.completed) {
            progressBar.style.background = 'linear-gradient(90deg, #10b981, #059669)';
        } else {
            progressBar.style.background = 'linear-gradient(90deg, #4255ff, #3347ec)';
        }
    }
    
    // Update status icon
    const statusIcon = document.getElementById('goal-status-icon');
    if (statusIcon) {
        if (goal.completed) {
            statusIcon.innerHTML = '<i data-lucide="check-circle"></i>';
            statusIcon.style.color = '#10b981';
        } else {
            statusIcon.innerHTML = '<i data-lucide="target"></i>';
            statusIcon.style.color = '#4255ff';
        }
        // Reinit lucide
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
}

function celebrateGoalCompletion() {
    // Show celebration toast
    showToast('🎉 Hoàn thành mục tiêu hôm nay! Tuyệt vời!', 'success');
    
    // Update streak as bonus
    updateStreak();
    
    // Play animation
    const goalWidget = document.querySelector('.daily-goal-widget');
    if (goalWidget) {
        goalWidget.classList.add('goal-completed');
        setTimeout(() => {
            goalWidget.classList.remove('goal-completed');
        }, 2000);
    }
}

function openGoalSettings() {
    const currentGoal = getDailyGoal();
    const target = currentGoal ? currentGoal.targetCards : 20;
    
    const newTarget = prompt(`Đặt mục tiêu học mỗi ngày (số thẻ):`, target);
    if (newTarget && !isNaN(newTarget) && newTarget > 0) {
        setDailyGoal(newTarget);
    }
}
