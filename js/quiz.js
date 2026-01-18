/* ========================================
   QUIZ.JS - CHỨC NĂNG QUIZ/TEST
   ======================================== */

// ===== BIẾN TOÀN CỤC =====
let quizQuestions = []; // Mảng câu hỏi quiz
let currentQuestionIndex = 0; // Index câu hỏi hiện tại
let score = 0; // Điểm số
let userAnswers = []; // Lưu câu trả lời của người dùng

// ===== 1. BẮT ĐẦU QUIZ =====
function startQuiz(set) {
    if (!set || set.cards.length < 2) {
        showToast('Bộ thẻ cần có ít nhất 2 thẻ để làm quiz!', 'warning');
        return;
    }
    
    // Reset
    currentQuestionIndex = 0;
    score = 0;
    userAnswers = [];
    
    // Tạo câu hỏi từ bộ thẻ
    quizQuestions = generateQuizQuestions(set);
    
    // Chuyển sang màn quiz
    showScreen('quiz');
    
    // Ẩn kết quả, hiện câu hỏi
    document.getElementById('quiz-container').classList.remove('hidden');
    document.getElementById('quiz-result').classList.add('hidden');
    
    // Hiển thị câu hỏi đầu tiên
    displayQuestion(0);
    
    console.log('Bắt đầu quiz với', quizQuestions.length, 'câu hỏi');
}

// ===== 2. TẠO CÂU HỎI QUIZ =====
function generateQuizQuestions(set) {
    const questions = [];
    
    // Tạo câu hỏi từ mỗi thẻ
    set.cards.forEach((card, index) => {
        // Tạo đáp án sai từ các thẻ khác
        const wrongAnswers = set.cards
            .filter((c, i) => i !== index) // Loại bỏ thẻ hiện tại
            .map(c => c.definition)
            .sort(() => Math.random() - 0.5) // Xáo trộn
            .slice(0, 3); // Lấy 3 đáp án sai
        
        // Đáp án đúng
        const correctAnswer = card.definition;
        
        // Tất cả đáp án
        const allAnswers = [correctAnswer, ...wrongAnswers];
        
        // Xáo trộn vị trí đáp án
        allAnswers.sort(() => Math.random() - 0.5);
        
        questions.push({
            question: card.term,
            answers: allAnswers,
            correctAnswer: correctAnswer
        });
    });
    
    // Xáo trộn thứ tự câu hỏi
    questions.sort(() => Math.random() - 0.5);
    
    return questions;
}

// ===== 3. HIỂN THỊ CÂU HỎI =====
function displayQuestion(index) {
    if (index >= quizQuestions.length) {
        // Hết câu hỏi -> hiển thị kết quả
        showQuizResult();
        return;
    }
    
    currentQuestionIndex = index;
    const question = quizQuestions[index];
    
    // Cập nhật tiêu đề câu hỏi
    document.getElementById('question-text').textContent = question.question;
    
    // Cập nhật progress
    document.getElementById('question-progress').textContent = 
        `Câu ${index + 1}/${quizQuestions.length}`;
    
    // Hiển thị các đáp án
    const answersContainer = document.getElementById('answers-container');
    answersContainer.innerHTML = '';
    
    question.answers.forEach((answer, i) => {
        const answerBtn = document.createElement('button');
        answerBtn.className = 'answer-btn';
        answerBtn.textContent = answer;
        answerBtn.dataset.answer = answer;
        
        // Click chọn đáp án
        answerBtn.addEventListener('click', function() {
            selectAnswer(answer, answerBtn);
        });
        
        answersContainer.appendChild(answerBtn);
    });
    
    console.log(`Câu ${index + 1}:`, question.question);
}

// ===== 4. CHỌN ĐÁP ÁN =====
function selectAnswer(selectedAnswer, btnElement) {
    const question = quizQuestions[currentQuestionIndex];
    const isCorrect = selectedAnswer === question.correctAnswer;
    
    // Vô hiệu hóa tất cả nút
    const allBtns = document.querySelectorAll('.answer-btn');
    allBtns.forEach(btn => {
        btn.disabled = true;
        btn.style.cursor = 'not-allowed';
        
        // Hiển thị đáp án đúng
        if (btn.dataset.answer === question.correctAnswer) {
            btn.classList.add('correct');
        }
    });
    
    // Nếu chọn sai, highlight đáp án sai
    if (!isCorrect) {
        btnElement.classList.add('wrong');
    } else {
        score++; // Tăng điểm nếu đúng
    }
    
    // Lưu câu trả lời
    userAnswers.push({
        question: question.question,
        selectedAnswer: selectedAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect: isCorrect
    });
    
    // Chuyển câu tiếp theo sau 1.5 giây
    setTimeout(() => {
        displayQuestion(currentQuestionIndex + 1);
    }, 1500);
    
    console.log(isCorrect ? 'Đúng!' : 'Sai!', 'Điểm:', score);
}

// ===== 5. HIỂN THỊ KẾT QUẢ =====
function showQuizResult() {
    // Ẩn container câu hỏi
    document.getElementById('quiz-container').classList.add('hidden');
    
    // Hiện kết quả
    const resultDiv = document.getElementById('quiz-result');
    resultDiv.classList.remove('hidden');
    
    // Tính phần trăm
    const percentage = Math.round((score / quizQuestions.length) * 100);
    
    // Hiển thị điểm
    const scoreText = document.getElementById('score-text');
    scoreText.textContent = `Điểm: ${score}/${quizQuestions.length} (${percentage}%)`;
    
    // Thay đổi màu dựa trên kết quả
    if (percentage >= 80) {
        scoreText.style.color = '#56ab2f'; // Xanh lá
        scoreText.textContent += ' - Xuất sắc!';
    } else if (percentage >= 60) {
        scoreText.style.color = '#f5af19'; // Vàng
        scoreText.textContent += ' - Khá tốt!';
    } else {
        scoreText.style.color = '#eb3349'; // Đỏ
        scoreText.textContent += ' - Cần cố gắng thêm!';
    }
    
    console.log('Kết quả quiz:', score, '/', quizQuestions.length);
    
    // Update streak khi hoàn thành quiz
    if (typeof updateStreak === 'function') {
        updateStreak();
    }
    
    // Hiển thị chi tiết các câu trả lời (tùy chọn)
    // showDetailedResults();
}

// ===== 6. LÀM LẠI QUIZ =====
function retryQuiz() {
    if (currentSet) {
        startQuiz(currentSet);
    } else {
        showToast('Không thể làm lại quiz. Vui lòng chọn bộ thẻ!', 'error');
    }
}

// ===== 7. GẮN SỰ KIỆN =====
document.addEventListener('DOMContentLoaded', function() {
    
    // Nút "Làm lại"
    const retryBtn = document.getElementById('retry-quiz');
    if (retryBtn) {
        retryBtn.addEventListener('click', retryQuiz);
    }
    
    console.log('Quiz.js đã sẵn sàng!');
});

// ===== 8. HIỂN THỊ CHI TIẾT CÂU TRẢ LỜI (BONUS) =====
function showDetailedResults() {
    const resultDiv = document.getElementById('quiz-result');
    
    let detailsHTML = '<div style="margin-top: 30px; text-align: left;">';
    detailsHTML += '<h3>Chi tiết câu trả lời:</h3>';
    
    userAnswers.forEach((answer, index) => {
        const icon = answer.isCorrect ? '✓' : '✗';
        const color = answer.isCorrect ? '#56ab2f' : '#eb3349';
        
        detailsHTML += `
            <div style="padding: 15px; margin: 10px 0; background: #f8f9fa; border-radius: 8px; border-left: 4px solid ${color};">
                <strong style="color: ${color};">${icon} Câu ${index + 1}:</strong> ${answer.question}<br>
                <span style="color: #666;">Bạn chọn: ${answer.selectedAnswer}</span><br>
                ${!answer.isCorrect ? `<span style="color: #56ab2f;">Đáp án đúng: ${answer.correctAnswer}</span>` : ''}
            </div>
        `;
    });
    
    detailsHTML += '</div>';
    
    resultDiv.innerHTML += detailsHTML;
}
