# ============================================================
#  CAP NHAT WEBSITE TREN MAY CHU (Windows) - chay bang PowerShell
#  Dung: mo PowerShell tai thu muc du an roi chay:  .\update.ps1
#  Script lam: git pull -> npm install -> deploy:update (db push + build) -> pm2 restart
#  KHONG chay seed (seed se ghi de noi dung khach da nhap).
#  KHONG dung file .env va thu muc public/uploads (deu duoc git bo qua).
# ============================================================
$ErrorActionPreference = 'Stop'

Write-Host "==> [1/4] Keo code moi tu GitHub..." -ForegroundColor Cyan
git pull

Write-Host "==> [2/4] Cai dependencies..." -ForegroundColor Cyan
npm install

Write-Host "==> [3/4] Dong bo CSDL (prisma db push) + build..." -ForegroundColor Cyan
npm run deploy:update

Write-Host "==> [4/4] Khoi dong lai ung dung (PM2)..." -ForegroundColor Cyan
pm2 restart benhvien

Write-Host ""
Write-Host "OK - Cap nhat xong! Kiem tra: pm2 status / pm2 logs benhvien" -ForegroundColor Green
