# ============================================================
#  CAP NHAT WEBSITE TREN MAY CHU (Windows) - chay bang PowerShell
#  Dung: mo PowerShell tai thu muc du an roi chay:  .\update.ps1
#  Lam: fetch + ep khop ban remote -> npm install -> db push + build -> pm2 restart
#  KHONG chay seed (seed se ghi de noi dung khach da nhap).
#  KHONG dung .env va public/uploads (deu duoc git bo qua).
# ============================================================

function Stop-IfFailed($msg) {
  if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "LOI: $msg (ma loi $LASTEXITCODE). Dung lai - KHONG restart app." -ForegroundColor Red
    exit 1
  }
}

Write-Host "==> [1/4] Keo code moi tu GitHub (ep khop ban remote)..." -ForegroundColor Cyan
git fetch origin
Stop-IfFailed "git fetch that bai (kiem tra mang / SSH)"
# Ep code khop het ban tren GitHub -> KHONG bao gio ket vi thay doi cuc bo
# (vd package-lock.json bi npm sua nhe). .env / public/uploads khong bi anh huong (git bo qua).
git reset --hard origin/main
Stop-IfFailed "git reset that bai"

Write-Host "==> [2/4] Cai dependencies..." -ForegroundColor Cyan
npm install
Stop-IfFailed "npm install that bai"

Write-Host "==> [3/4] Dong bo CSDL (prisma db push) + build..." -ForegroundColor Cyan
npm run deploy:update
Stop-IfFailed "db push / build that bai. Kiem tra PostgreSQL co dang chay khong:  Get-Service postgresql*  (neu Stopped: Start-Service <ten>)"

Write-Host "==> [4/4] Khoi dong lai ung dung (PM2)..." -ForegroundColor Cyan
pm2 restart benhvien

Write-Host ""
Write-Host "OK - Cap nhat xong! Kiem tra: pm2 status / pm2 logs benhvien" -ForegroundColor Green
