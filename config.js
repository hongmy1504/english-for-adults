/* =====================================================================
   CẤU HÌNH BÁN HÀNG & MỞ KHÓA PRO — English for Adults (A1–C2)
   Chỉ cần sửa 4 dòng BANK_ID / ACCOUNT_NO / ACCOUNT_NAME / CONTACT_ZALO
   là hệ thống VietQR & bán mã kích hoạt hoạt động ngay trên Cloudflare/GitHub!
   ===================================================================== */
window.EFA_CONFIG = {
  // Đặt false nếu muốn mở miễn phí toàn bộ 140 bài
  FREEMIUM_ENABLED: true,

  // 36 bài học thử miễn phí (6 bài tiêu biểu mỗi chặng A1 → C2)
  FREE_UNITS: [
    1, 2, 3, 8, 14, 19,
    21, 24, 31, 36, 37, 40,
    46, 53, 55, 56, 69, 71,
    76, 77, 79, 85, 95, 97,
    101, 108, 109, 111, 113, 117,
    121, 122, 127, 131, 135, 139
  ],

  // Giá bán gói 1 năm (Web 140 bài + 12 cuốn PDF 1.618 trang)
  PRICE_VND: 300000,
  ORIGINAL_PRICE_VND: 699000,
  SUBSCRIPTION_DAYS: 365,
  PLAN_LABEL: '1 năm',
  PRODUCT_NAME: 'Gói PRO 1 Năm: Web 140 Units (A1–C2) + 12 Sách PDF (1.618 trang)',

  // Thông tin nhận tiền VietQR
  // Mã ngân hàng phổ biến: VCB, TCB, MB, ACB, BIDV, VPB, TPB, VIB, ICB (VietinBank)
  BANK_ID: 'VCB',
  ACCOUNT_NO: '0331000401350',
  ACCOUNT_NAME: 'TRAN THI HONG MY',
  TRANSFER_PREFIX: 'EFA',

  // Kênh gửi mã kích hoạt sau khi khách chuyển khoản
  CONTACT_ZALO: 'https://zalo.me/0905279584',
  CONTACT_LABEL: 'Nhắn Zalo nhận mã trong 1 phút',
  CONTACT_NOTE: 'Sau khi chuyển khoản đúng nội dung, chụp biên lai gửi qua Zalo (0905 279 584) để nhận mã kích hoạt mở khóa PRO 1 năm (365 ngày) ngay lập tức.',

  // Link Google Drive / OneDrive chứa trọn bộ 12 cuốn PDF (chỉ hiện sau khi mở khóa PRO!)
  PDF_BUNDLE_URL: '',

  // Mã kiểm tra đồng bộ với scripts/Generate-LicenseCode.ps1
  // (Khi bán chính thức trên Cloudflare Pages + KV, điền VERIFY_ENDPOINT: '/api/verify')
  LICENSE_SALT: 'HONGMY-EFA2026-PRO-9482',
  VERIFY_ENDPOINT: '',

  // URL công khai hiển thị trên chứng nhận PNG
  SITE_URL: 'https://hongmy1504.github.io/english-for-adults/'
};
