# 🧪 Hướng dẫn Test App Flashcard

## 📋 Checklist Test Đầy Đủ

### ✅ PHẦN 1: Test Giao Diện Cơ Bản

#### 1.1. Mở file `index.html`
- [ ] Double-click vào `index.html`
- [ ] Trang web mở trong trình duyệt
- [ ] Không có lỗi console (F12 để mở Developer Tools)

**Kiểm tra:**
- Nền gradient tím đẹp
- Header "Flashcard Learning" hiển thị
- Thấy 2 bộ thẻ mẫu:
  - "Từ vựng tiếng Anh cơ bản"
  - "Thuật ngữ lập trình Web"
- Nút "Tạo bộ thẻ mới" hiển thị

---

### ✅ PHẦN 2: Test Flashcard Mode

#### 2.1. Click vào bộ thẻ "Từ vựng tiếng Anh cơ bản"

**Kỳ vọng:**
- [ ] Chuyển sang màn hình học
- [ ] Thấy flashcard với chữ "Hello"
- [ ] Thấy "1 / 5" ở dưới
- [ ] Có nút "Quay lại", "Trước", "Sau", "Lật thẻ", "Làm Quiz"

#### 2.2. Test lật thẻ

**Cách test:**
- [ ] Click nút "Lật thẻ"
- [ ] Thẻ lật và hiển thị "Xin chào"
- [ ] Click lại lần nữa, thẻ lật về "Hello"

**Hoặc dùng phím tắt:**
- [ ] Nhấn **Space** hoặc **Enter** để lật

#### 2.3. Test điều hướng

**Dùng nút:**
- [ ] Click "Sau" → Thẻ 2 hiển thị "Goodbye"
- [ ] Click "Sau" nhiều lần → Đến thẻ 5 (cuối)
- [ ] Click "Sau" lần nữa → Alert "Đây là thẻ cuối cùng!"
- [ ] Click "Trước" → Quay lại thẻ 4
- [ ] Click "Trước" nhiều lần → Về thẻ 1
- [ ] Click "Trước" lần nữa → Alert "Đây là thẻ đầu tiên!"

**Dùng phím tắt:**
- [ ] **Arrow Right (→)** → Thẻ sau
- [ ] **Arrow Left (←)** → Thẻ trước

#### 2.4. Test quay lại Home

- [ ] Click nút "Quay lại"
- [ ] Về màn hình chính với danh sách bộ thẻ

---

### ✅ PHẦN 3: Test Quiz Mode

#### 3.1. Bắt đầu quiz

- [ ] Click vào bộ thẻ "Thuật ngữ lập trình Web"
- [ ] Click nút "Làm Quiz"
- [ ] Chuyển sang màn hình quiz
- [ ] Thấy câu hỏi đầu tiên
- [ ] Thấy 4 đáp án
- [ ] Thấy "Câu 1/5"

#### 3.2. Test chọn đáp án

**Test đáp án đúng:**
- [ ] Chọn đáp án đúng
- [ ] Đáp án đúng hiển thị màu xanh
- [ ] Tự động chuyển câu sau 1.5 giây

**Test đáp án sai:**
- [ ] Chọn đáp án sai
- [ ] Đáp án sai hiển thị màu đỏ
- [ ] Đáp án đúng hiển thị màu xanh
- [ ] Tự động chuyển câu tiếp

#### 3.3. Test kết quả quiz

- [ ] Hoàn thành tất cả câu hỏi
- [ ] Thấy màn hình kết quả
- [ ] Thấy điểm số (X/5) và phần trăm
- [ ] Thấy nhận xét ("Xuất sắc!" / "Khá tốt!" / "Cần cố gắng thêm!")

#### 3.4. Test làm lại

- [ ] Click "Làm lại"
- [ ] Quiz reset và bắt đầu lại từ đầu
- [ ] Câu hỏi được xáo trộn (khác lần trước)

#### 3.5. Test quay lại

- [ ] Click "Quay lại học"
- [ ] Về màn hình flashcard mode

---

### ✅ PHẦN 4: Test Tạo Bộ Thẻ Mới

#### 4.1. Mở modal

- [ ] Ở màn Home, click "Tạo bộ thẻ mới"
- [ ] Modal (popup) hiển thị
- [ ] Thấy form với các trường:
  - Tên bộ thẻ
  - Mô tả
  - 2 thẻ mẫu sẵn

#### 4.2. Test thêm thẻ

- [ ] Click "Thêm thẻ"
- [ ] Thẻ thứ 3 xuất hiện
- [ ] Click nhiều lần → Nhiều thẻ được thêm

#### 4.3. Test xóa thẻ

- [ ] Click "Xóa thẻ này" trên 1 thẻ
- [ ] Thẻ đó biến mất

#### 4.4. Test validation

**Test thiếu tên:**
- [ ] Để trống "Tên bộ thẻ"
- [ ] Để trống tất cả thẻ
- [ ] Click "Lưu"
- [ ] Alert "Vui lòng nhập tên bộ thẻ!"

**Test thiếu thẻ:**
- [ ] Nhập tên bộ thẻ
- [ ] Xóa hết tất cả thẻ
- [ ] Click "Lưu"
- [ ] Alert "Vui lòng thêm ít nhất 1 thẻ!"

#### 4.5. Test tạo thành công

- [ ] Nhập tên: "Test Set"
- [ ] Nhập mô tả: "Đây là bộ test"
- [ ] Thêm 3 thẻ:
  - Term: "A", Definition: "Letter A"
  - Term: "B", Definition: "Letter B"
  - Term: "C", Definition: "Letter C"
- [ ] Click "Lưu"
- [ ] Alert "Đã tạo bộ 'Test Set' với 3 thẻ!"
- [ ] Modal đóng
- [ ] Thấy bộ "Test Set" xuất hiện trong danh sách

#### 4.6. Test đóng modal

**Cách 1: Nút X**
- [ ] Mở modal
- [ ] Click nút "×" (X) góc trên phải
- [ ] Modal đóng

**Cách 2: Nút Hủy**
- [ ] Mở modal
- [ ] Click nút "Hủy"
- [ ] Modal đóng

**Cách 3: Click bên ngoài**
- [ ] Mở modal
- [ ] Click vào vùng tối bên ngoài modal
- [ ] Modal đóng

---

### ✅ PHẦN 5: Test Xóa Bộ Thẻ

#### 5.1. Xóa bộ thẻ

- [ ] Click nút "Xóa" trên card "Test Set"
- [ ] Alert xác nhận "Bạn có chắc muốn xóa bộ thẻ này?"
- [ ] Click "OK"
- [ ] Bộ "Test Set" biến mất khỏi danh sách

#### 5.2. Test hủy xóa

- [ ] Click nút "Xóa"
- [ ] Click "Cancel" trong alert
- [ ] Bộ thẻ vẫn còn

---

### ✅ PHẦN 6: Test localStorage (Lưu dữ liệu)

#### 6.1. Test lưu tự động

- [ ] Tạo 1 bộ thẻ mới "My Set"
- [ ] **Refresh trang** (F5)
- [ ] Bộ "My Set" vẫn còn đó
- [ ] Dữ liệu được lưu thành công!

#### 6.2. Kiểm tra localStorage

- [ ] Mở Developer Tools (F12)
- [ ] Vào tab **Application** (Chrome) hoặc **Storage** (Firefox)
- [ ] Mở **Local Storage** → URL của trang
- [ ] Thấy key `flashcardSets` với dữ liệu JSON

---

### ✅ PHẦN 7: Test Responsive (Mobile)

#### 7.1. Test mobile view

- [ ] Mở Developer Tools (F12)
- [ ] Toggle Device Toolbar (Ctrl+Shift+M)
- [ ] Chọn "iPhone 12" hoặc "iPad"
- [ ] Kiểm tra giao diện có responsive không

---

### ✅ PHẦN 8: Test Hiệu Năng & Animations

#### 8.1. Test animations

- [ ] Lật thẻ → Animation smooth
- [ ] Chuyển màn hình → Fade in mượt
- [ ] Hover vào nút → Nhấc lên một chút
- [ ] Click nút → Nhấn xuống

#### 8.2. Test console errors

- [ ] Mở Console (F12)
- [ ] Test tất cả tính năng
- [ ] Không có lỗi màu đỏ
- [ ] Chỉ thấy log màu xanh/đen

---

## 🐛 Các Lỗi Thường Gặp

### Lỗi 1: "Cannot read property..."
**Nguyên nhân:** Element không tồn tại
**Cách fix:** Kiểm tra ID trong HTML khớp với JavaScript

### Lỗi 2: Thẻ không lật
**Nguyên nhân:** CSS flip animation không hoạt động
**Cách fix:** Kiểm tra class `flipped` được thêm vào

### Lỗi 3: localStorage không hoạt động
**Nguyên nhân:** Chạy file:// protocol hoặc incognito mode
**Cách fix:** Dùng trình duyệt bình thường, không incognito

### Lỗi 4: Modal không đóng
**Nguyên nhân:** Event listener chưa được gắn
**Cách fix:** Kiểm tra `attachEventListeners()`

---

## ✅ Tổng Kết

Sau khi test hết tất cả, bạn nên có:

- ✅ App hoạt động 100% không lỗi
- ✅ Tất cả tính năng đều chạy
- ✅ Dữ liệu được lưu khi refresh
- ✅ Animations mượt mà
- ✅ Responsive trên mobile

---

## 📝 Report

Sau khi test xong, hãy báo lại cho tôi:

**✅ Nếu mọi thứ OK:**
→ Gõ: "Test xong, không có lỗi"
→ Chúng ta sẽ chuyển sang bước nâng cấp

**❌ Nếu có lỗi:**
→ Gõ: "Có lỗi ở phần X"
→ Mô tả lỗi là gì
→ Tôi sẽ giúp fix

---

**Chúc bạn test vui! 🧪**
