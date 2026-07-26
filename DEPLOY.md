# Hướng dẫn cài đặt (Deploy) trên máy chủ Windows

Áp dụng cho máy chủ khách cung cấp: **http://192.168.1.100:8888**

App này gồm: Next.js 16 + PostgreSQL (Prisma) + đăng nhập (NextAuth) + upload ảnh (lưu cục bộ trong `public/uploads`).

> ⚠️ **Đọc trước — lưu ý quan trọng:**
> 1. **Upload ảnh lưu cục bộ** vào `public/uploads` — chạy được cả khi mạng nội bộ kín, **không cần Internet**. Khi cập nhật code về sau, **giữ lại thư mục `public/uploads`** để không mất ảnh đã tải lên.
> 2. Máy dùng để **build** (`npm run build`) cần Internet 1 lần để tải font chữ (next/font tự host) — sau đó người dùng cuối không cần Internet.
> 3. Toàn bộ mật khẩu/secret nằm trong file `.env` — **không chia sẻ, không đưa lên mạng**.

---

## 0. Cần cài sẵn trên máy chủ

| Phần mềm | Ghi chú |
|---|---|
| **Node.js 20 LTS trở lên** | Tải tại https://nodejs.org (bản LTS). Cài xong mở PowerShell gõ `node -v` để kiểm tra. |
| **PostgreSQL 15/16** | Tải tại https://www.postgresql.org/download/windows/. Nhớ **mật khẩu** đặt cho user `postgres` khi cài. |
| **Git** | Để kéo mã nguồn từ GitHub (khuyến nghị — xem mục 1). Tải tại https://git-scm.com/download/win. Có sẵn cả `ssh-keygen`. |

---

## 1. Lấy mã nguồn bằng Git qua SSH key (làm 1 lần — sau này chỉ cần `git pull`)

Cách này tránh phải nén zip gửi qua remote mỗi lần cập nhật.

**Bước 1.1 — Tạo SSH key trên máy chủ** (bỏ qua nếu đã có sẵn `id_ed25519`):
```powershell
ssh-keygen -t ed25519 -C "server-benhvien" -f "$env:USERPROFILE\.ssh\id_ed25519" -N '""'
Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub"   # copy toàn bộ dòng này
```

**Bước 1.2 — Thêm khóa vào GitHub (chỉ quyền đọc):**
- Mở repo trên GitHub → **Settings** → **Deploy keys** → **Add deploy key**.
- Title: `may-chu-benhvien` · Key: dán nội dung `.pub` vừa copy · **KHÔNG** tích "Allow write access".
- (Deploy key an toàn hơn tài khoản cá nhân: chỉ đọc đúng repo này, không đụng repo khác.)

**Bước 1.3 — Tải code về `C:\apps\benhvien`:**
```powershell
ssh -T git@github.com     # lần đầu gõ 'yes'; báo "successfully authenticated" là ok
New-Item -ItemType Directory -Force C:\apps | Out-Null
cd C:\apps
git clone git@github.com:datonefeed/hospital-cms.git benhvien
cd C:\apps\benhvien
```

> Không dùng Git thì vẫn có thể copy tay thư mục dự án lên `C:\apps\benhvien` (bỏ `node_modules`, `.next`) — nhưng lần sau phải copy lại mỗi lần cập nhật.

---

## 2. Tạo cơ sở dữ liệu PostgreSQL

Mở **pgAdmin** (cài kèm PostgreSQL) hoặc dùng dòng lệnh, tạo 1 database rỗng tên `benhvien`:

```powershell
# Cách dùng dòng lệnh (nhập mật khẩu postgres khi được hỏi):
& "C:\Program Files\PostgreSQL\16\bin\createdb.exe" -U postgres benhvien
```

---

## 3. Tạo file cấu hình `.env`

Copy file mẫu rồi điền giá trị thật:

```powershell
Copy-Item .env.production.example .env
notepad .env
```

Trong `.env` cần sửa:
- `DATABASE_URL` → thay `POSTGRES_PASSWORD` bằng mật khẩu Postgres bạn vừa đặt.
- `AUTH_SECRET` → tạo chuỗi ngẫu nhiên (chạy lệnh dưới rồi dán kết quả vào):
  ```powershell
  [Convert]::ToBase64String((1..32 | % { Get-Random -Maximum 256 }))
  ```
- `AUTH_URL` và `NEXT_PUBLIC_APP_URL` → giữ nguyên `http://192.168.1.100:8888` (đổi nếu IP/cổng khác).
- Giữ nguyên dòng `AUTH_TRUST_HOST=true` (bắt buộc, nếu thiếu sẽ **lỗi đăng nhập**).

---

## 4. Cài thư viện, tạo bảng, dữ liệu ban đầu, và build

Chạy lần lượt trong PowerShell tại `C:\apps\benhvien`:

```powershell
npm install                 # cài thư viện (để mặc định, KHÔNG dùng --omit=dev vì build cần)
npm run deploy:setup        # tạo bảng DB + tài khoản admin + dữ liệu mặc định
npm run build               # build bản production (chạy 1-3 phút)
```

`npm run deploy:setup` tương đương: `prisma generate` + `prisma db push` + tạo dữ liệu mẫu.
Nếu chạy lại lần sau, nó **không** ghi đè dữ liệu đã có (dùng upsert) nên an toàn.

---

## 5. Chạy app nền + tự khởi động khi bật máy (PM2)

Chạy `npm run start` trong cửa sổ CMD sẽ **tắt khi bạn đăng xuất/đóng remote**. Dùng **PM2** để chạy như dịch vụ:

```powershell
# Cài PM2 (1 lần duy nhất cho máy)
npm install -g pm2 pm2-windows-startup
pm2-startup install

# Khởi động app
cd C:\apps\benhvien
pm2 start ecosystem.config.js
pm2 save                     # ghi nhớ để tự bật lại khi khởi động máy
```

Lệnh quản lý thường dùng:
```powershell
pm2 status                   # xem trạng thái
pm2 logs benhvien            # xem log (Ctrl+C để thoát)
pm2 restart benhvien         # khởi động lại
pm2 stop benhvien            # dừng
```

---

## 6. Mở cổng 8888 trên tường lửa (nếu chưa)

```powershell
# Chạy PowerShell với quyền Administrator:
New-NetFirewallRule -DisplayName "Benh vien 8888" -Direction Inbound -LocalPort 8888 -Protocol TCP -Action Allow
```

Sau đó mở trình duyệt (máy khác trong mạng): **http://192.168.1.100:8888**

---

## 7. Đăng nhập lần đầu & đổi mật khẩu (QUAN TRỌNG cho an toàn)

- Trang quản trị: **http://192.168.1.100:8888/login**
- Tài khoản mặc định: **admin@benhvien.vn** / mật khẩu **Admin@123**
- 👉 **Đăng nhập xong hãy đổi mật khẩu ngay** trong mục **Tài khoản → Đổi mật khẩu**, và cân nhắc đổi luôn email admin.

---

## 8. Cập nhật code về sau mà KHÔNG mất dữ liệu khách đã nhập

> Dữ liệu (trang, bài viết, bác sĩ, cài đặt) nằm trong **PostgreSQL**, ảnh nằm trong thư mục **public/uploads** — **tách rời code**. Sửa code + build lại KHÔNG đụng dữ liệu (giữ nguyên DB và `public/uploads`). Nếu bản cập nhật có đổi cấu trúc DB (ví dụ thêm bảng mới), chạy thêm `npx prisma db push`. Cứ yên tâm cập nhật theo quy trình dưới.

**Bước 1 — Sao lưu DB trước (phòng hờ):**
```powershell
& "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe" -U postgres benhvien > C:\backup\benhvien_truoc_update.sql
```

**Bước 2 — Cập nhật code (giữ nguyên `.env`, database và `public/uploads`):**
```powershell
cd C:\apps\benhvien
.\update.ps1
```
Script `update.ps1` tự làm: `git pull` → `npm install` → `npm run deploy:update` (prisma db push + build, **KHÔNG** seed) → `pm2 restart benhvien`.

> - Lần đầu chạy `.ps1` nếu báo chặn, mở PowerShell (Administrator) chạy 1 lần: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` rồi thử lại.
> - `git pull` **không đụng** `.env` và `public/uploads` vì đã được `.gitignore` (dữ liệu ảnh + cấu hình an toàn).

### ⛔ KHI CẬP NHẬT, TUYỆT ĐỐI KHÔNG:
- Chạy `dropdb` / `createdb` / xóa database → **mất sạch dữ liệu**.
- Chạy `npm run deploy:setup` hay `npm run seed` (chỉ dùng lúc cài lần đầu; seed dùng upsert nên không ghi đè, nhưng tránh cho chắc).
- Xóa/ghi đè file `.env`.
- Nếu `prisma db push` báo cảnh báo kiểu **"data loss" / cần `--accept-data-loss`** (xảy ra khi đổi kiểu/xóa cột) → **DỪNG LẠI, sao lưu và hỏi kỹ trước**, đừng bấm đồng ý bừa.

---

## 9. Sao lưu dữ liệu định kỳ (khuyến nghị)

```powershell
& "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe" -U postgres benhvien > C:\backup\benhvien_2026-07-03.sql
```
Nên đặt lịch (Task Scheduler) sao lưu hằng ngày và copy file backup sang nơi khác.

---

## 10. Xử lý sự cố thường gặp

| Hiện tượng | Nguyên nhân & cách xử lý |
|---|---|
| Đăng nhập báo lỗi / văng ra ngay | Thiếu `AUTH_TRUST_HOST=true` hoặc `AUTH_URL` sai. Sửa `.env` rồi `pm2 restart benhvien`. |
| Trang trắng / lỗi 500 | Xem `pm2 logs benhvien`. Thường do `DATABASE_URL` sai hoặc PostgreSQL chưa chạy. |
| Không kết nối được DB | Kiểm tra service **postgresql** đang chạy (Services.msc), đúng mật khẩu/tên DB trong `DATABASE_URL`. |
| Upload ảnh báo lỗi / không lưu | Kiểm tra app có quyền ghi vào thư mục `public/uploads` (app tự tạo nếu chưa có). Xem `pm2 logs benhvien`. |
| Ảnh đã upload bị mất sau khi cập nhật | Do thư mục `public/uploads` bị xoá/ghi đè khi deploy — nhớ giữ lại thư mục này giữa các lần cập nhật. |
| Máy khác trong mạng không vào được | Chưa mở cổng 8888 (bước 6), hoặc app chưa chạy (`pm2 status`). |
| App tắt sau khi restart máy | Chưa chạy `pm2 save` + `pm2-startup install` (bước 5). |

---

## 11. Checklist an toàn

- [ ] Đã đổi mật khẩu admin mặc định (`Admin@123`).
- [ ] `AUTH_SECRET` là chuỗi ngẫu nhiên riêng, không dùng chuỗi mẫu.
- [ ] File `.env` chỉ nằm trên máy chủ, không chia sẻ.
- [ ] Chỉ mở cổng 8888 trong mạng nội bộ (không NAT ra Internet trừ khi cần).
- [ ] Đã đổi **mật khẩu phần mềm remote** (UltraViewer/AnyDesk) sau khi cài xong.
- [ ] Đã thiết lập sao lưu DB định kỳ.
- [ ] (Nếu chạy tên miền) Đã đặt reverse proxy + HTTPS bằng Caddy — xem mục 12.

---

## 12. Gắn tên miền + HTTPS bằng Caddy (khuyến nghị)

App chạy ở cổng 8888. Để truy cập bằng tên miền (vd `https://benhviennhi.vn`) thay cho `IP:8888`, dùng **Caddy** làm reverse proxy — nhẹ, cấu hình ngắn, **TỰ ĐỘNG** xin & gia hạn chứng chỉ HTTPS nếu server công khai.

> **Điều kiện (server công khai):** tên miền đã trỏ bản ghi **A** về **IP tĩnh** của server, và cổng **80 + 443** đã được mở/forward ra Internet. Nếu chỉ chạy LAN nội bộ, xem TRƯỜNG HỢP 2 trong `Caddyfile.example`.

**12.1 — Cài Caddy:** tải `caddy.exe` tại https://caddyserver.com/download (Windows amd64), lưu vào `C:\caddy\`.

**12.2 — Tạo Caddyfile:**
```powershell
cd C:\caddy
Copy-Item C:\apps\benhvien\Caddyfile.example Caddyfile
notepad Caddyfile        # thay ten-mien-cua-ban.vn bằng tên miền thật; xóa phần không dùng
```

**12.3 — Mở cổng 80 & 443 (PowerShell Administrator):**
```powershell
New-NetFirewallRule -DisplayName "HTTP 80"  -Direction Inbound -LocalPort 80  -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "HTTPS 443" -Direction Inbound -LocalPort 443 -Protocol TCP -Action Allow
```

**12.4 — Chạy Caddy:**
```powershell
cd C:\caddy
.\caddy.exe run          # chạy thử (Ctrl+C để dừng); xem có báo lấy chứng chỉ thành công không
```
Chạy nền + tự bật khi mở máy (cài dịch vụ bằng nssm):
```powershell
nssm install caddy C:\caddy\caddy.exe run
nssm set caddy AppDirectory C:\caddy
nssm start caddy
```

**12.5 — Đổi `.env` sang tên miền rồi restart app:**
```powershell
cd C:\apps\benhvien
notepad .env
#   AUTH_URL=https://ten-mien-cua-ban.vn
#   NEXT_PUBLIC_APP_URL=https://ten-mien-cua-ban.vn
#   (giữ AUTH_TRUST_HOST=true)
pm2 restart benhvien
```
Xong: truy cập **https://ten-mien-cua-ban.vn**. App vẫn nghe cổng 8888 nội bộ, Caddy đứng trước ở 80/443.
