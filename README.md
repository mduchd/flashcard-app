# 📚 Flashcard Basic - Version HTML/CSS/JS

Version đơn giản sử dụng HTML, CSS, và JavaScript thuần. **BẮT ĐẦU TỪ ĐÂY!**

## 🎯 Mục tiêu học

Qua version này bạn sẽ học:
- ✅ Cấu trúc HTML cơ bản
- ✅ Styling với CSS (flexbox, animations)
- ✅ JavaScript DOM manipulation
- ✅ localStorage để lưu dữ liệu
- ✅ Event handling
- ✅ CSS animations (flip card effect)

## 📁 Cấu trúc file

```
flashcard-basic/
├── index.html              # Trang chủ - Layout chính
├── css/
│   └── style.css          # Tất cả CSS styles
├── js/
│   ├── app.js             # Logic chính, điều hướng
│   ├── flashcard.js       # Quản lý flashcard sets và cards
│   └── quiz.js            # Logic quiz/test
├── images/                # Thư mục chứa hình ảnh
└── README.md              # File này
```

## 🚀 Cách chạy

1. Mở thư mục `flashcard-basic`
2. Double-click vào `index.html`
3. Trang web sẽ mở trong trình duyệt
4. Không cần cài đặt gì cả!

## ✨ Tính năng

### 1. Quản lý Flashcard Sets
- Tạo bộ thẻ mới (Set)
- Đặt tên và mô tả cho set
- Xóa set không cần thiết

### 2. Quản lý Cards
- Thêm thẻ vào set (Term - Definition)
- Sửa nội dung thẻ
- Xóa thẻ
- Có thể thêm hình ảnh (tùy chọn)

### 3. Chế độ học - Flashcard Mode
- Lật thẻ để xem định nghĩa
- Điều hướng qua/lại giữa các thẻ
- Shuffle (xáo trộn) thẻ

### 4. Chế độ Quiz
- Câu hỏi trắc nghiệm 4 đáp án
- Tự động tạo đáp án sai từ các thẻ khác
- Hiển thị kết quả và điểm số
- Xem lại đáp án sai

## 📊 Dữ liệu mẫu

Dự án sẽ có sẵn một số bộ thẻ mẫu:
- **Tiếng Anh cơ bản**: Từ vựng thông dụng
- **Lập trình Web**: Các thuật ngữ HTML/CSS/JS
- **Toán học**: Công thức cơ bản

## 🎨 Thiết kế

- Giao diện hiện đại, clean
- Màu sắc hài hòa
- Responsive (hoạt động tốt trên mobile)
- Smooth animations

## 💾 Lưu trữ dữ liệu

Dữ liệu được lưu trong **localStorage** của trình duyệt:
- Không cần server
- Dữ liệu tồn tại ngay cả khi đóng trình duyệt
- Chỉ lưu trên máy bạn (không sync giữa thiết bị)

## 🐛 Các vấn đề thường gặp

**Q: Dữ liệu bị mất khi refresh?**  
A: Kiểm tra localStorage có hoạt động không. Không dùng chế độ incognito.

**Q: Hình ảnh không hiển thị?**  
A: Đảm bảo hình ảnh nằm trong thư mục `images/`

**Q: CSS không load?**  
A: Kiểm tra đường dẫn trong thẻ `<link>` ở `index.html`

## 📝 Ghi chú khi học

- Đọc kỹ comment trong code
- Thử thay đổi màu sắc, font chữ
- Thêm tính năng mới (ví dụ: dark mode)
- Debug bằng F12 Developer Tools

## 🔜 Bước tiếp theo

Sau khi hiểu rõ version này:
1. Thử thêm tính năng mới
2. Deploy lên GitHub Pages
3. Chuyển sang `flashcard-react` để học React

---

**Chúc bạn học tốt!** 🎉
