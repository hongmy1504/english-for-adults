# Hướng dẫn Vận hành & Bán hàng — English for Adults Web App (A1 → C2)

Web App tĩnh tích hợp sẵn **5 tính năng kiếm tiền & giữ chân học viên** — **0 phí server, chạy mượt trên Cloudflare Pages & GitHub Pages!**

## 1. Cấu hình nhận tiền VietQR & Giá bán (`config.js`)
Mở file **`config.js`** và thay 4 dòng thông tin thật của bạn:
```js
PRICE_VND: 300000,               // Giá bán gói 1 năm (365 ngày)
SUBSCRIPTION_DAYS: 365,          // Thời hạn gói PRO
PLAN_LABEL: '1 năm',
BANK_ID: 'VCB',                  // Vietcombank
ACCOUNT_NO: '0331000401350',     // Số tài khoản nhận tiền
ACCOUNT_NAME: 'TRAN THI HONG MY',// Tên chủ tài khoản (không dấu)
CONTACT_ZALO: '',                // Điền link Zalo thật, vd: https://zalo.me/090xxxxxxx
PDF_BUNDLE_URL: '',              // Link 12 cuốn PDF (chỉ hiện sau khi mở PRO)
LICENSE_SALT: 'HONGMY-EFA2026-PRO-9482', // Đồng bộ với Generate-LicenseCode.ps1 và /api/verify
```
*(Nếu muốn mở miễn phí toàn bộ 140 bài bất cứ lúc nào, chỉ cần đổi `FREEMIUM_ENABLED: false`.)*

## 2. Tạo mã kích hoạt bán cho khách
Mở PowerShell và chạy:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "..\04_Source_Markdown_and_Tools\scripts\Generate-LicenseCode.ps1" -Count 5 -Customer "Ten khach - SDT"
```
Mã sẽ có dạng **`EFA-XXXX-XXXX-XXXX`**, đồng bộ thuật toán kiểm tra với `pro-features.js` và `/api/verify`, đồng thời tự lưu lịch sử bán vào `04_Source_Markdown_and_Tools\issued_codes.csv`.

## 3. Đưa lên Cloudflare Pages (60 giây — miễn phí, cực nhanh tại VN)
1. Đăng nhập https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Chọn repo **`hongmy1504/english-for-adults`**.
3. Để trống **Build command**, **Build output directory** = `/` (hoặc để trống).
4. Bấm **Save and Deploy** → nhận ngay domain `*.pages.dev` siêu tốc, CDN toàn cầu, không giới hạn băng thông!
5. *(Tùy chọn nâng cao chống share mã):* Vào **Settings → Functions → KV namespace bindings**, tạo KV tên `LICENSES_KV` và đổi `VERIFY_ENDPOINT: '/api/verify'` trong `config.js`.

## 4. Cập nhật dữ liệu khi sửa giáo trình Markdown
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "..\04_Source_Markdown_and_Tools\scripts\Build-WebData.ps1"
```
