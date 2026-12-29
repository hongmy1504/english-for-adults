/* =====================================================================
   CẤU HÌNH BÁN HÀNG & MỞ KHÓA PRO — English for Adults (A1–C2)
   Chỉ cần sửa 4 dòng BANK_ID / ACCOUNT_NO / ACCOUNT_NAME / CONTACT_ZALO
   là hệ thống VietQR & bán mã kích hoạt hoạt động ngay trên Cloudflare/GitHub!
   ===================================================================== */
window.EFA_CONFIG = {
  // Đặt false nếu muốn mở miễn phí toàn bộ 140 bài
  FREEMIUM_ENABLED: false,

  // 49 bài học thử miễn phí (35% mỗi chặng A1 → C2, theo thứ tự học)
  FREE_UNITS: [
    1, 2, 3, 4, 5, 6, 7,
    21, 22, 23, 24, 25, 26, 27, 28, 29,
    46, 47, 48, 49, 50, 51, 52, 53, 54, 55,
    76, 77, 78, 79, 80, 81, 82, 83, 84,
    101, 102, 103, 104, 105, 106, 107,
    121, 122, 123, 124, 125, 126, 127
  ],

  // 2 gói bán PRO: 1 năm (300k, mã EFA-...) & Trọn đời (499k, mã EFL-...)
  PRICE_VND: 300000,
  ORIGINAL_PRICE_VND: 699000,
  SUBSCRIPTION_DAYS: 365,
  PLAN_LABEL: '1 năm',
  LIFETIME_PRICE_VND: 499000,
  LIFETIME_ORIGINAL_PRICE_VND: 1299000,
  LIFETIME_LABEL: 'Trọn đời',
  PRODUCT_NAME: 'English for Adults PRO: 140 Units (A1–C2) + Studio + 12 Sách PDF (1.618 trang)',

  // Thông tin nhận tiền VietQR
  // Mã ngân hàng phổ biến: VCB, TCB, MB, ACB, BIDV, VPB, TPB, VIB, ICB (VietinBank)
  BANK_ID: 'VCB',
  ACCOUNT_NO: '0331000401350',
  ACCOUNT_NAME: 'TRAN THI HONG MY',
  TRANSFER_PREFIX: 'EFA',

  // Kênh gửi mã kích hoạt sau khi khách chuyển khoản
  CONTACT_ZALO: 'https://zalo.me/0905279584',
  CONTACT_LABEL: 'Nhắn Zalo nhận mã trong 1 phút',
  CONTACT_NOTE: 'Sau khi chuyển khoản đúng nội dung, chụp biên lai gửi qua Zalo (0905 279 584) để nhận mã kích hoạt PRO ngay lập tức.',

  // Link Google Drive / OneDrive chứa trọn bộ 12 cuốn PDF (chỉ hiện sau khi mở khóa PRO!)
  PDF_BUNDLE_URL: '',

  // Mã kiểm tra đồng bộ với scripts/Generate-LicenseCode.ps1
  // (Khi bán chính thức trên Cloudflare Pages + KV, điền VERIFY_ENDPOINT: '/api/verify')
  LICENSE_SALT: 'HONGMY-EFA2026-PRO-9482',
  VERIFY_ENDPOINT: '',

  // URL công khai hiển thị trên chứng nhận PNG
  SITE_URL: 'https://hongmy1504.github.io/english-for-adults/'
};
