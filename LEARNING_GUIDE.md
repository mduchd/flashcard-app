# 📚 Hướng dẫn học từng bước - Flashcard App

Chào mừng bạn! File này sẽ hướng dẫn bạn tự tay xây dựng ứng dụng flashcard từ đầu.

## 🎯 Mục tiêu

Sau khi hoàn thành, bạn sẽ có:
- ✅ Một trang web flashcard hoạt động đầy đủ
- ✅ Hiểu cách HTML/CSS/JS làm việc cùng nhau
- ✅ Biết cách lưu dữ liệu với localStorage
- ✅ Nắm vững DOM manipulation
- ✅ Tự tin làm các dự án web khác

## 📋 Kế hoạch học (6 bước chính)

```
Step 1: Tạo HTML cơ bản ⏱️ 30 phút
Step 2: Styling với CSS ⏱️ 1-2 giờ
Step 3: JavaScript - Cấu trúc dữ liệu ⏱️ 30 phút
Step 4: Tạo và quản lý flashcard sets ⏱️ 1-2 giờ
Step 5: Chế độ học (Flashcard mode) ⏱️ 1-2 giờ
Step 6: Chế độ Quiz ⏱️ 1-2 giờ
```

**Tổng thời gian:** Khoảng 6-10 giờ (có thể chia làm nhiều ngày)

---

## 📍 Bạn đang ở: BƯỚC 0 - Chuẩn bị

### Kiểm tra môi trường

Bạn cần:
- ✅ Một text editor (VS Code, Notepad++, hoặc Notepad cũng được)
- ✅ Một trình duyệt web (Chrome, Firefox, Edge)
- ✅ Thư mục dự án đã tạo

### Hiểu cấu trúc thư mục

```
flashcard-basic/
├── index.html          ← Sẽ tạo ở Step 1
├── css/
│   └── style.css      ← Sẽ tạo ở Step 2
├── js/
│   ├── app.js         ← Sẽ tạo ở Step 3
│   ├── flashcard.js   ← Sẽ tạo ở Step 4
│   └── quiz.js        ← Sẽ tạo ở Step 6
└── images/            ← Có thể thêm hình ảnh sau
```

---

## 🚀 STEP 1: Tạo file HTML cơ bản

### Mục tiêu
Tạo cấu trúc HTML cho trang web với 3 màn hình chính:
1. **Home** - Danh sách các bộ flashcard
2. **Study** - Màn hình học với chế độ lật thẻ
3. **Quiz** - Màn hình làm quiz

### 1.1. Tạo file `index.html`

Bạn hãy tạo file `index.html` trong thư mục `flashcard-basic` và bắt đầu với cấu trúc cơ bản sau:

```html
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Flashcard Learning App</title>
    
    <!-- Link CSS -->
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <!-- Nội dung sẽ thêm ở bước tiếp theo -->
    
    <h1>Flashcard App đang xây dựng...</h1>
    
    <!-- Link JavaScript -->
    <script src="js/app.js"></script>
    <script src="js/flashcard.js"></script>
    <script src="js/quiz.js"></script>
</body>
</html>
```

**Giải thích:**
- `<!DOCTYPE html>`: Khai báo file HTML5
- `<meta charset="UTF-8">`: Hỗ trợ tiếng Việt
- `<meta name="viewport"...>`: Responsive trên mobile
- `<link rel="stylesheet">`: Liên kết file CSS
- `<script src="...">`: Liên kết file JavaScript (đặt cuối body để tải sau khi HTML load xong)

### 1.2. Test lần đầu

1. Lưu file `index.html`
2. Double-click để mở trong trình duyệt
3. Bạn sẽ thấy dòng chữ "Flashcard App đang xây dựng..."

**✅ Checkpoint:** Nếu thấy chữ hiển thị, bạn đã hoàn thành Step 1.1!

### 1.3. Thêm cấu trúc cho màn hình Home

Bây giờ thay thế nội dung trong `<body>` bằng code sau:

```html
<body>
    <!-- CONTAINER CHÍNH -->
    <div id="app">
        
        <!-- HEADER -->
        <header class="header">
            <h1>📚 Flashcard Learning</h1>
            <p class="subtitle">Học tập hiệu quả với flashcard</p>
        </header>

        <!-- MÀN HÌNH HOME -->
        <div id="home-screen" class="screen active">
            <div class="container">
                <h2>Các bộ flashcard của bạn</h2>
                
                <!-- Nút tạo bộ flashcard mới -->
                <button id="create-set-btn" class="btn btn-primary">
                    ➕ Tạo bộ thẻ mới
                </button>
                
                <!-- Danh sách các bộ thẻ -->
                <div id="sets-container" class="sets-grid">
                    <!-- Các bộ thẻ sẽ được thêm động bằng JavaScript -->
                </div>
            </div>
        </div>

        <!-- MÀN HÌNH HỌC (FLASHCARD MODE) -->
        <div id="study-screen" class="screen">
            <div class="container">
                <button id="back-to-home" class="btn btn-secondary">⬅️ Quay lại</button>
                
                <h2 id="study-title">Đang học...</h2>
                
                <!-- Flashcard -->
                <div id="flashcard" class="flashcard">
                    <div class="flashcard-inner">
                        <div class="flashcard-front">
                            <p id="card-term">Thuật ngữ</p>
                        </div>
                        <div class="flashcard-back">
                            <p id="card-definition">Định nghĩa</p>
                        </div>
                    </div>
                </div>
                
                <!-- Điều khiển -->
                <div class="controls">
                    <button id="prev-card" class="btn">⬅️ Trước</button>
                    <span id="card-progress">1 / 10</span>
                    <button id="next-card" class="btn">➡️ Sau</button>
                </div>
                
                <button id="flip-card" class="btn btn-primary">🔄 Lật thẻ</button>
                <button id="start-quiz" class="btn btn-success">📝 Làm Quiz</button>
            </div>
        </div>

        <!-- MÀN HÌNH QUIZ -->
        <div id="quiz-screen" class="screen">
            <div class="container">
                <button id="back-to-study" class="btn btn-secondary">⬅️ Quay lại học</button>
                
                <h2>Quiz Mode</h2>
                
                <!-- Câu hỏi -->
                <div id="quiz-container">
                    <div class="quiz-question">
                        <h3 id="question-text">Câu hỏi đang tải...</h3>
                        <p id="question-progress">Câu 1/10</p>
                    </div>
                    
                    <!-- Các đáp án -->
                    <div id="answers-container" class="answers-grid">
                        <!-- Đáp án sẽ được thêm bằng JavaScript -->
                    </div>
                </div>
                
                <!-- Kết quả -->
                <div id="quiz-result" class="quiz-result hidden">
                    <h3>Hoàn thành!</h3>
                    <p id="score-text">Điểm: 0/10</p>
                    <button id="retry-quiz" class="btn btn-primary">🔄 Làm lại</button>
                </div>
            </div>
        </div>

    </div>

    <!-- Modal tạo/sửa bộ thẻ -->
    <div id="modal" class="modal hidden">
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2 id="modal-title">Tạo bộ thẻ mới</h2>
            
            <form id="set-form">
                <label for="set-name">Tên bộ thẻ:</label>
                <input type="text" id="set-name" required placeholder="Ví dụ: Từ vựng tiếng Anh">
                
                <label for="set-description">Mô tả:</label>
                <textarea id="set-description" placeholder="Mô tả ngắn về bộ thẻ"></textarea>
                
                <h3>Thẻ flashcard</h3>
                <div id="cards-editor">
                    <!-- Cards sẽ được thêm động -->
                </div>
                
                <button type="button" id="add-card-btn" class="btn btn-secondary">➕ Thêm thẻ</button>
                
                <div class="modal-actions">
                    <button type="submit" class="btn btn-primary">💾 Lưu</button>
                    <button type="button" class="btn btn-secondary close">Hủy</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Link JavaScript -->
    <script src="js/app.js"></script>
    <script src="js/flashcard.js"></script>
    <script src="js/quiz.js"></script>
</body>
```

**Giải thích cấu trúc:**

1. **`#app`**: Container chính chứa toàn bộ ứng dụng
2. **`.header`**: Header với tiêu đề
3. **`.screen`**: Mỗi màn hình (Home, Study, Quiz) là một div có class `screen`
   - Class `active` quyết định màn hình nào hiển thị
4. **`#modal`**: Popup để tạo/sửa bộ flashcard

### 1.4. Test lại

Lưu file và refresh trình duyệt. Bạn sẽ thấy nhiều nội dung hơn (nhưng chưa được styling đẹp).

**✅ Checkpoint Step 1:** HTML cơ bản đã hoàn thành!

---

## ⏸️ DỪNG LẠI ĐÂY

Đây là điểm dừng cho **Step 1**. 

**Nhiệm vụ của bạn:**
1. ✅ Tạo file `index.html`
2. ✅ Copy code HTML ở trên vào file
3. ✅ Lưu và mở trong trình duyệt
4. ✅ Xác nhận bạn thấy nội dung (mặc dù chưa đẹp)

**Khi đã xong, hãy báo lại cho tôi:**
- Gõ: "Step 1 xong" hoặc "Tiếp tục Step 2"
- Nếu gặp lỗi, chụp ảnh màn hình và hỏi tôi

---

## Roadmap các bước tiếp theo

- [ ] **Step 1:** HTML cơ bản ← BẠN ĐANG Ở ĐÂY
- [ ] **Step 2:** CSS - Làm đẹp giao diện
- [ ] **Step 3:** JavaScript - Cấu trúc dữ liệu
- [ ] **Step 4:** Tạo và quản lý sets
- [ ] **Step 5:** Flashcard mode
- [ ] **Step 6:** Quiz mode

**Chúc bạn code vui! 🚀**
