/* =====================================================================
   CẤU HÌNH BÁN HÀNG & MỞ KHÓA PRO — English for Adults (A1–C2)
   Chỉ cần sửa 4 dòng BANK_ID / ACCOUNT_NO / ACCOUNT_NAME / CONTACT_ZALO
   là hệ thống VietQR & bán mã kích hoạt hoạt động ngay trên Cloudflare/GitHub!
   ===================================================================== */
window.EFA_CONFIG = {
  // Đặt false nếu muốn mở miễn phí toàn bộ 140 bài
  FREEMIUM_ENABLED: true,

  // 8 bài học thử miễn phí tiêu biểu từ A1 đến C2 (phễu hút khách cực mạnh)
  FREE_UNITS: [1, 2, 36, 71, 77, 117, 121, 139],

  // Giá bán trọn đời (Web 140 bài + 12 cuốn PDF 1.618 trang)
  PRICE_VND: 299000,
  ORIGINAL_PRICE_VND: 699000,
  PRODUCT_NAME: 'Combo Trọn Đời: Web 140 Units (A1–C2) + 12 Sách PDF (1.618 trang)',

  // Thông tin nhận tiền VietQR (HÃY THAY BẰNG TÀI KHOẢN THẬT CỦA BẠN!)
  // Mã ngân hàng phổ biến: VCB, TCB, MB, ACB, BIDV, VPB, TPB, VIB, ICB (VietinBank)
  BANK_ID: 'VCB',
  ACCOUNT_NO: '0123456789',
  ACCOUNT_NAME: 'NGUYEN VAN A',
  TRANSFER_PREFIX: 'EFA',

  // Kênh gửi mã kích hoạt sau khi khách chuyển khoản
  CONTACT_ZALO: 'https://zalo.me/',
  CONTACT_LABEL: 'Nhắn Zalo nhận mã trong 1 phút',
  CONTACT_NOTE: 'Sau khi chuyển khoản đúng nội dung, chụp biên lai gửi qua Zalo/Messenger để nhận mã kích hoạt mở khóa trọn đời ngay lập tức.',

  // Link Google Drive / OneDrive chứa trọn bộ 12 cuốn PDF (chỉ hiện sau khi mở khóa PRO!)
  PDF_BUNDLE_URL: '',

  // Mã kiểm tra đồng bộ với scripts/Generate-LicenseCode.ps1
  // (Khi bán chính thức trên Cloudflare Pages + KV, điền VERIFY_ENDPOINT: '/api/verify')
  LICENSE_SALT: 'EFA2026-A1C2-PRO-KEY',
  VERIFY_ENDPOINT: '',

  // URL công khai hiển thị trên chứng nhận PNG
  SITE_URL: 'https://hongmy1504.github.io/english-for-adults/'
};
