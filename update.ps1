# ============================================================
#  CẬP NHẬT WEBSITE TRÊN MÁY CHỦ (Windows) — chạy bằng PowerShell
#  Dùng: mở PowerShell tại thư mục dự án rồi chạy:  .\update.ps1
#  Việc script làm: kéo code mới -> cài lib -> đồng bộ DB + build -> restart PM2.
#  KHÔNG chạy seed (seed sẽ ghi đè nội dung khách đã nhập).
#  KHÔNG đụng file .env và thư mục public/uploads (đều được git bỏ qua).
# ============================================================
$ErrorActionPreference = 'Stop'

Write-Host "==> [1/4] Kéo code mới từ GitHub..." -ForegroundColor Cyan
git pull

Write-Host "==> [2/4] Cài đặt dependencies..." -ForegroundColor Cyan
npm install

Write-Host "==> [3/4] Đồng bộ CSDL (prisma db push) + build..." -ForegroundColor Cyan
npm run deploy:update

Write-Host "==> [4/4] Khởi động lại ứng dụng (PM2)..." -ForegroundColor Cyan
pm2 restart benhvien

Write-Host "`n✅ Cập nhật xong! Kiểm tra: pm2 status / pm2 logs benhvien" -ForegroundColor Green
