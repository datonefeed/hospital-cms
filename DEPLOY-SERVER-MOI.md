# Chuyển website sang SERVER MỚI (Windows Server 2025) — giữ nguyên dữ liệu

Mục tiêu: dựng lại y hệt server cũ (giữ theme, logo, favicon, banner, bác sĩ, mọi
chỉnh sửa) bằng cách **migrate CSDL + copy file upload**. Vẫn dùng cách cũ:
Node + PostgreSQL + PM2 + Cloudflare Tunnel. KHÔNG Docker.

> Nội dung khoa (ảnh 24 khoa) đã nằm trong git → `git clone` tự có. Chỉ cần mang
> theo: **CSDL** (theme/bác sĩ/bài viết/trang...) và **file khách upload** (logo,
> favicon, banner) vì chúng KHÔNG ở trong git.

---

## PHẦN 1 — Trên SERVER CŨ (lấy dữ liệu ra)

Mở PowerShell tại `D:\apps\benhvien`. Đổi `16` thành đúng phiên bản PostgreSQL đang cài.

```powershell
# 1. Xuất CSDL ra 1 file (nhập mật khẩu postgres khi được hỏi)
& "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe" -U postgres -d benhvien -Fc -f D:\benhvien.dump

# 2. Nén toàn bộ file upload (logo/favicon/banner + ảnh khoa)
Compress-Archive -Path D:\apps\benhvien\public\uploads\* -DestinationPath D:\uploads-backup.zip -Force
```

Chuyển **2 file** `D:\benhvien.dump` và `D:\uploads-backup.zip` sang server mới
(qua UltraViewer truyền file, hoặc up tạm lên Drive rồi tải về).

> Ghi lại giúp 2 thứ trong `.env` server cũ để dùng lại: **AUTH_SECRET** và
> **mật khẩu postgres** (nếu muốn giữ nguyên). Mở `D:\apps\benhvien\.env` xem.

---

## PHẦN 2 — Trên SERVER MỚI (dựng lại)

### B1. Cài phần mềm nền (tải & cài, chọn mặc định)
- **Node.js LTS** (nodejs.org) — kèm npm.
- **Git** (git-scm.com).
- **PostgreSQL** — cài **cùng dòng hoặc mới hơn** server cũ (vd 16/17). Nhớ **mật khẩu postgres** đặt lúc cài.
- Rồi mở PowerShell:
  ```powershell
  npm install -g pm2
  ```

### B2. Lấy code
```powershell
cd D:\
mkdir apps -Force; cd apps
git clone https://github.com/datonefeed/hospital-cms.git benhvien
cd benhvien
```

### B3. Phục hồi CSDL (từ file dump mang sang)
```powershell
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE DATABASE benhvien;"
& "C:\Program Files\PostgreSQL\16\bin\pg_restore.exe" -U postgres -d benhvien --no-owner --no-privileges D:\benhvien.dump
```

### B4. Phục hồi file upload
```powershell
Expand-Archive -Path D:\uploads-backup.zip -DestinationPath D:\apps\benhvien\public\uploads -Force
```

### B5. Tạo file `.env` (copy mẫu rồi sửa)
```powershell
Copy-Item .env.production.example .env
notepad .env
```
Sửa các dòng:
- `DATABASE_URL="postgresql://postgres:<MẬT_KHẨU_POSTGRES_MỚI>@localhost:5432/benhvien"`
- `AUTH_SECRET=<dán y như server cũ>`  (giữ nguyên để khỏi phải đăng nhập lại)
- `AUTH_URL="https://benhviennhihaiduong.vn"`
- `AUTH_TRUST_HOST=true`
- `NEXT_PUBLIC_APP_URL="https://benhviennhihaiduong.vn"`

### B6. Cài thư viện + build
```powershell
npm install
npx prisma generate
npm run build
```
> KHÔNG chạy `seed`/`db push`/`import` — vì CSDL đã phục hồi đầy đủ ở B3 (chạy sẽ ghi đè/mất dữ liệu).
>
> **Bác sĩ:** nếu server cũ vẫn đang là bác sĩ MẪU (tên Nguyễn Văn An, Hoàng Minh
> Đức...) thì sau khi build chạy 1 lần để lấy bác sĩ THẬT từ 24 khoa:
> ```powershell
> npx tsx prisma/extract-doctors.ts
> ```
> Nếu server cũ đã có bác sĩ thật rồi thì bỏ qua (migrate đã mang sang).

### B7. Chạy app bằng PM2
```powershell
pm2 start ecosystem.config.js
pm2 save
```
Kiểm tra local trên server: mở trình duyệt vào `http://localhost:8888`.
Cho tự chạy khi bật máy: xem cách Task Scheduler trong `DEPLOY.md`.

### B8. Cloudflare Tunnel (tạo tunnel MỚI trên máy này)
Tải `cloudflared.exe` (dự án cloudflare/cloudflared, bản windows-amd64) vào `C:\cloudflared\`, rồi:
```powershell
cd C:\cloudflared
.\cloudflared.exe login                         # đăng nhập Cloudflare, chọn domain benhviennhihaiduong.vn
.\cloudflared.exe tunnel create benhvien-moi    # tạo tunnel, lưu file credentials .json
```
Tạo `C:\Users\<user>\.cloudflared\config.yml`:
```yaml
tunnel: benhvien-moi
credentials-file: C:\Users\<user>\.cloudflared\<ID-tunnel>.json
ingress:
  - hostname: benhviennhihaiduong.vn
    service: http://localhost:8888
  - service: http_status:404
```
Trỏ tên miền vào tunnel mới (đây là bước CẮT SANG SERVER MỚI):
```powershell
.\cloudflared.exe tunnel route dns benhvien-moi benhviennhihaiduong.vn
.\cloudflared.exe tunnel run benhvien-moi
```
Cho tự chạy khi bật máy: Task Scheduler `ONSTART` chạy `cloudflared tunnel run benhvien-moi` (xem DEPLOY.md).

---

## PHẦN 3 — Kiểm tra & cắt hẳn
1. Mở `https://benhviennhihaiduong.vn` (tab ẩn danh) → phải hiện **y hệt server cũ**: theme xanh lá, logo, 24 khoa, bác sĩ, banner.
2. Thử đăng nhập admin (tài khoản cũ vẫn dùng được vì CSDL đã migrate).
3. Khi chắc chắn server mới chạy tốt → **tắt tunnel + PM2 trên server cũ** (đỡ chạy song song).

---

## Cập nhật code về sau (như cũ)
Trên server mới, mỗi lần có code mới: `cd D:\apps\benhvien` → `.\update.ps1`.
