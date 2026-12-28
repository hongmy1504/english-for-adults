# Hướng dẫn dùng Web App — English for Adults (140 Units · A1 → C2)

Web App tĩnh **100% không cần cài đặt, không tốn phí hosting, không cần tài khoản**.

## 1. Mở học ngay trên máy (Offline / Online)
1. Vào thư mục `05_Interactive_Web_App`.
2. Nhấp đúp vào **`index.html`** — mở bằng **Microsoft Edge** hoặc **Google Chrome** là mượt nhất.
3. Mọi tiến độ học (bài đã xong, từ đã thuộc, câu trả lời đang gõ) tự động lưu trong trình duyệt.

## 2. Tính năng chính
- **140 Units (A1 → C2)** · **9.401 từ vựng** · **840 mẫu câu Standard ↔ Natural Spoken**.
- **Âm thanh tiếng Anh US / UK** miễn phí (chỉnh tốc độ `0.75× / 1.0× / 1.15×`), tự động fallback sang giọng hệ thống khi mất mạng.
- **Luyện tập đa dạng mỗi bài:** Flashcards (`EN → VI` / `VI → EN`), Quiz nghe/nhìn chọn nghĩa, Xếp câu, Điền từ (Cloze), Đọc đuổi Hội thoại & Bài đọc, Đáp án ẩn (bấm mới hiện).
- **Tìm kiếm tức thì** theo tên bài, ngữ pháp hoặc bất kỳ từ nào trong 9.401 từ.

## 3. Đưa lên mạng miễn phí (nếu muốn học trên điện thoại)
- **Netlify Drop:** kéo thả cả thư mục `05_Interactive_Web_App` lên https://app.netlify.com/drop là có link dùng ngay.
- **GitHub Pages:** đẩy nội dung thư mục này lên repo GitHub → bật **Settings → Pages**.

## 4. Cập nhật dữ liệu khi bạn sửa Markdown
Chạy lệnh PowerShell sau để biên dịch lại toàn bộ dữ liệu `data/*.js` trong vài giây:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "04_Source_Markdown_and_Tools\scripts\Build-WebData.ps1"
```
