# TÀI LIỆU DỰ ÁN — WEBSITE BỆNH VIỆN CMS

**Dành cho Claude Code Agent**
Phiên bản: 2.0 | Ngày: 01/07/2026

---

## 1. TỔNG QUAN DỰ ÁN

### Mục tiêu
Xây dựng hệ thống website bệnh viện Việt Nam gồm 2 phần:
- **Landing Page** (public): Hiển thị thông tin bệnh viện, tin tức, dịch vụ, đội ngũ bác sĩ cho người dùng cuối
- **Admin Panel** (private): Quản trị viên đăng bài, chỉnh sửa landing page, upload ảnh/video, quản lý menu, quản lý đội ngũ bác sĩ, quản lý tài khoản & phân quyền, cài đặt website

### Tham khảo thiết kế
- Website mẫu: https://benhviennhihaiduong.vn
- Phong cách: Bệnh viện Việt Nam, màu xanh dương y tế #0066cc, chuyên nghiệp, dễ đọc
- 12 màn hình UI (React + Tailwind CSS + shadcn/ui) đã được thiết kế đầy đủ

---

## 2. TECH STACK

```
Framework:     Next.js 16 (App Router, TypeScript)
UI Runtime:    React 19
Styling:       Tailwind CSS v4 + shadcn/ui (base-nova / Base UI)
Database:      PostgreSQL
ORM:           Prisma
Auth:          NextAuth.js v5 (kiểm tra version ổn định thực tế trước khi cài,
               không mặc định dùng tag @beta nếu đã có bản chính thức)
Rich Editor:   TipTap
Drag & Drop:   @dnd-kit/core + @dnd-kit/sortable
Upload:        Uploadthing (ảnh/video)
Icons:         Lucide React
Deploy:        Vercel (frontend) + Neon (database)
```

Toàn bộ version trong `package.json` phải pin cụ thể (không dùng `^`), đúng bản đã resolve trong lockfile.

---

## 3. CÀI ĐẶT BAN ĐẦU

### 3.1 Cài các thư viện backend/data còn thiếu

```bash
# Database
npm install prisma @prisma/client
npx prisma init

# Auth — kiểm tra version ổn định thực tế trước khi cài
npm install next-auth @auth/prisma-adapter

# Upload
npm install uploadthing @uploadthing/react

# Utilities
npm install date-fns slugify bcryptjs
npm install --save-dev @types/bcryptjs

# Form validation
npm install react-hook-form @hookform/resolvers zod
```

Không cần cài lại: Next.js, React, Tailwind, shadcn/ui, dnd-kit, Tiptap, Lucide — các phần này thuộc UI layer, cài đặt và pin version theo đúng stack ở mục 2.

### 3.2 Biến môi trường (.env)

```env
# Database (Neon)
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"

# NextAuth
AUTH_SECRET="random-secret-string-minimum-32-chars"
AUTH_URL="http://localhost:3000"

# Uploadthing
UPLOADTHING_SECRET="sk_live_..."
UPLOADTHING_APP_ID="..."

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Bệnh viện Nhi Hải Dương"
```

---

## 4. CẤU TRÚC THƯ MỤC ĐẦY ĐỦ

Route trong `app/admin/*` dùng tiếng Anh (không dùng slug tiếng Việt), để nhất quán với code component/props/action đều viết tiếng Anh theo quy ước dự án.

```
src/
├── app/
│   ├── (landing)/                    ← Group: trang public
│   │   ├── layout.tsx                ← Layout với Header + Footer
│   │   ├── page.tsx                  ← Trang chủ (render sections động)
│   │   ├── tin-tuc/
│   │   │   ├── page.tsx              ← Danh sách tin tức
│   │   │   └── [slug]/
│   │   │       └── page.tsx          ← Chi tiết bài viết
│   │   └── [slug]/
│   │       └── page.tsx              ← Các trang động (giới thiệu, dịch vụ...)
│   │
│   ├── admin/                        ← Group: trang admin (protected)
│   │   ├── layout.tsx                ← Layout admin: sidebar + topbar (render 1 lần duy nhất)
│   │   ├── page.tsx                  ← Dashboard tổng quan
│   │   ├── pages/
│   │   │   ├── page.tsx              ← Danh sách landing pages
│   │   │   └── edit/
│   │   │       └── page.tsx          ← Page Builder kéo thả
│   │   ├── posts/
│   │   │   ├── page.tsx              ← Danh sách bài viết
│   │   │   ├── new/
│   │   │   │   └── page.tsx          ← Tạo bài viết mới
│   │   │   └── [id]/
│   │   │       └── page.tsx          ← Sửa bài viết
│   │   ├── media/
│   │   │   └── page.tsx              ← Thư viện ảnh/video
│   │   ├── menu/
│   │   │   └── page.tsx              ← Quản lý menu điều hướng
│   │   ├── doctors/
│   │   │   └── page.tsx              ← Quản lý đội ngũ bác sĩ
│   │   ├── account/
│   │   │   └── page.tsx              ← Quản lý tài khoản & phân quyền
│   │   └── settings/
│   │       └── page.tsx              ← Cài đặt website
│   │
│   ├── account/
│   │   └── profile/
│   │       └── page.tsx              ← Hồ sơ cá nhân (route riêng, ngoài /admin/*)
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts          ← NextAuth handler
│   │   └── uploadthing/
│   │       └── route.ts              ← Upload handler
│   │
│   ├── login/
│   │   └── page.tsx                  ← Trang đăng nhập admin
│   │
│   ├── layout.tsx                    ← Root layout
│   └── globals.css
│
├── components/
│   ├── landing/                      ← Components trang public
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── sections/                 ← Các loại section
│   │   │   ├── HeroBanner.tsx
│   │   │   ├── TextImage.tsx
│   │   │   ├── ServiceGrid.tsx
│   │   │   ├── NewsList.tsx
│   │   │   ├── Gallery.tsx
│   │   │   ├── VideoSection.tsx
│   │   │   ├── ContactMap.tsx
│   │   │   ├── DoctorTeam.tsx        ← Lấy dữ liệu từ model Doctor thật, không hardcode
│   │   │   ├── FAQ.tsx
│   │   │   ├── Stats.tsx
│   │   │   ├── Partners.tsx
│   │   │   └── Announcement.tsx
│   │   └── SectionRenderer.tsx       ← Render đúng section theo type
│   │
│   ├── admin/                        ← Components admin
│   │   ├── sidebar.tsx               ← Chỉ render 1 lần trong admin/layout.tsx
│   │   ├── topbar.tsx
│   │   ├── builder/
│   │   │   ├── PageBuilder.tsx
│   │   │   ├── SectionLibrary.tsx
│   │   │   ├── PageCanvas.tsx        ← dnd-kit, DndContext có id cố định
│   │   │   ├── PropertyEditor.tsx
│   │   │   └── editors/
│   │   │       ├── HeroEditor.tsx
│   │   │       ├── ServiceGridEditor.tsx
│   │   │       ├── NewsEditor.tsx
│   │   │       ├── TeamEditor.tsx    ← Chọn bác sĩ từ model Doctor có sẵn
│   │   │       └── ...
│   │   ├── editor/
│   │   │   ├── TiptapEditor.tsx
│   │   │   └── EditorToolbar.tsx
│   │   ├── menu/
│   │   │   └── menu-tree.tsx         ← dnd-kit sortable-tree, tối đa 2 cấp
│   │   ├── doctors/
│   │   │   ├── DoctorTable.tsx
│   │   │   └── DoctorForm.tsx        ← Form nhiều section (dùng tabs/accordion)
│   │   ├── account/
│   │   │   ├── AccountTable.tsx
│   │   │   ├── AccountForm.tsx       ← Modal thêm/sửa + ma trận phân quyền
│   │   │   └── ConfirmDeleteDialog.tsx ← Dùng chung cho account, menu, doctors
│   │   └── media/
│   │       ├── MediaLibrary.tsx
│   │       ├── MediaUploader.tsx
│   │       └── MediaPicker.tsx
│   │
│   └── ui/                           ← shadcn/ui components (auto-generated)
│
├── lib/
│   ├── prisma.ts                     ← Prisma client singleton
│   ├── auth.ts                       ← NextAuth config
│   ├── uploadthing.ts                ← Uploadthing config
│   └── utils.ts                      ← Helper functions (cn, slugify...)
│
├── actions/                          ← Server Actions (đóng vai trò backend)
│   ├── page.actions.ts               ← CRUD landing pages + sections
│   ├── post.actions.ts               ← CRUD bài viết
│   ├── media.actions.ts              ← Quản lý media
│   ├── menu.actions.ts               ← Quản lý menu
│   ├── doctor.actions.ts             ← CRUD đội ngũ bác sĩ
│   ├── account.actions.ts            ← CRUD tài khoản, cập nhật phân quyền
│   └── setting.actions.ts            ← Đọc/ghi cài đặt
│
├── types/
│   └── index.ts                      ← TypeScript types toàn project
│
└── prisma/
    └── schema.prisma
```

---

## 5. DATABASE SCHEMA (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── AUTH & PHÂN QUYỀN ──────────────────────────

model User {
  id          String    @id @default(cuid())
  email       String    @unique
  password    String
  name        String
  phone       String?
  role        Role      @default(EDITOR)
  avatar      String?
  status      UserStatus @default(ACTIVE)
  permissions Json      // Ma trận phân quyền chi tiết theo module,
                         // ví dụ: { "pages": ["view","edit"], "posts": ["view","create","edit","delete"], ... }
  lastLogin   DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  activityLogs ActivityLog[]
}

enum Role {
  ADMIN
  EDITOR
  VIEWER
}

enum UserStatus {
  ACTIVE
  LOCKED
}

model ActivityLog {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  action    String   // Mô tả hành động, ví dụ: "Đã đăng bài viết 'Thông báo nghỉ lễ'"
  ip        String?
  createdAt DateTime @default(now())
}

// ─── LANDING PAGES ──────────────────────────────

model Page {
  id          String    @id @default(cuid())
  name        String
  slug        String    @unique
  description String?
  status      Status    @default(DRAFT)
  sections    Section[]
  seoTitle    String?
  seoDesc     String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Section {
  id        String   @id @default(cuid())
  pageId    String
  page      Page     @relation(fields: [pageId], references: [id], onDelete: Cascade)
  type      String   // "hero", "service_grid", "news", "gallery", "video", "contact", "team", "faq", "stats", "partners", "announcement", "text_image"
  order     Int
  visible   Boolean  @default(true)
  config    Json     // Toàn bộ nội dung/cấu hình của section
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// ─── TIN TỨC / BÀI VIẾT ─────────────────────────

model Post {
  id          String     @id @default(cuid())
  title       String
  slug        String     @unique
  content     String     @db.Text
  excerpt     String?
  thumbnail   String?
  status      Status     @default(DRAFT)
  categoryId  String?
  category    Category?  @relation(fields: [categoryId], references: [id])
  tags        PostTag[]
  seoTitle    String?
  seoDesc     String?
  views       Int        @default(0)
  publishedAt DateTime?
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

model Category {
  id    String @id @default(cuid())
  name  String
  slug  String @unique
  color String @default("#0066cc")
  posts Post[]
}

model Tag {
  id    String    @id @default(cuid())
  name  String    @unique
  posts PostTag[]
}

model PostTag {
  postId String
  tagId  String
  post   Post   @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag    Tag    @relation(fields: [tagId], references: [id], onDelete: Cascade)
  @@id([postId, tagId])
}

// ─── ĐỘI NGŨ BÁC SĨ ─────────────────────────────

model Doctor {
  id               String   @id @default(cuid())
  name             String
  title            String   // Học vị/chức danh, ví dụ: "PGS.TS.BS"
  avatar           String?
  specialtyId      String?
  specialty        Specialty? @relation(fields: [specialtyId], references: [id])
  yearsExperience  Int      @default(0)
  shortBio         String?
  fullBio          String?  @db.Text
  education        String[] // Danh sách quá trình đào tạo
  workExperience   String[] // Danh sách kinh nghiệm công tác
  scheduleDays     String[] // Ví dụ: ["Mon","Wed","Fri"]
  scheduleTime     String?
  featured         Boolean  @default(false) // Hiển thị trên trang chủ
  active           Boolean  @default(true)  // Đang làm việc
  priority         Int      @default(0)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}

model Specialty {
  id      String   @id @default(cuid())
  name    String
  slug    String   @unique
  doctors Doctor[]
}

// ─── MEDIA ──────────────────────────────────────

model Media {
  id        String    @id @default(cuid())
  filename  String
  url       String
  type      MediaType
  size      Int
  width     Int?
  height    Int?
  alt       String?
  createdAt DateTime  @default(now())
}

enum MediaType {
  IMAGE
  VIDEO
  DOCUMENT
}

// ─── MENU ───────────────────────────────────────

model Menu {
  id       String     @id @default(cuid())
  position MenuPosition @unique // HEADER | FOOTER | MOBILE
  items    MenuItem[]
}

enum MenuPosition {
  HEADER
  FOOTER
  MOBILE
}

model MenuItem {
  id           String     @id @default(cuid())
  menuId       String
  menu         Menu       @relation(fields: [menuId], references: [id], onDelete: Cascade)
  label        String
  linkType     MenuLinkType @default(INTERNAL)
  target       String?    // slug trang nội bộ, id bài viết, hoặc URL ngoài
  openInNewTab Boolean    @default(false)
  icon         String?
  order        Int
  visible      Boolean    @default(true)
  parentId     String?
  parent       MenuItem?  @relation("MenuItemChildren", fields: [parentId], references: [id])
  children     MenuItem[] @relation("MenuItemChildren")
}

enum MenuLinkType {
  INTERNAL
  POST
  EXTERNAL
  GROUP // Không liên kết, dùng làm nhóm cha
}

// ─── CÀI ĐẶT ────────────────────────────────────

model Setting {
  id    String @id @default(cuid())
  key   String @unique
  value String @db.Text
}

// ─── ENUM DÙNG CHUNG ─────────────────────────────

enum Status {
  DRAFT
  PUBLISHED
  SCHEDULED
}
```

---

## 6. CÁC LOẠI SECTION VÀ CẤU TRÚC CONFIG

Mỗi section lưu trường `config` dạng JSON. Riêng section `team` (Đội ngũ bác sĩ) chỉ lưu danh sách `doctorId` tham chiếu tới model `Doctor`, không nhúng lại toàn bộ thông tin bác sĩ vào config — tránh dữ liệu bị lệch giữa trang quản lý bác sĩ và section hiển thị trên landing page.

```typescript
// types/index.ts

// Hero Banner
type HeroConfig = {
  title: string
  subtitle: string
  backgroundImage: string
  overlayColor: string      // rgba
  overlayOpacity: number    // 0-100
  height: "sm" | "md" | "lg" | "full"
  cta1Label: string
  cta1Link: string
  cta2Label: string
  cta2Link: string
}

// Lưới dịch vụ / tiện ích
type ServiceGridConfig = {
  title: string
  columns: 2 | 3 | 4
  items: {
    id: string
    icon: string
    label: string
    link: string
    color: string
  }[]
}

// Văn bản + ảnh
type TextImageConfig = {
  title: string
  content: string           // HTML từ TipTap
  image: string
  imagePosition: "left" | "right"
  buttonLabel: string
  buttonLink: string
}

// Danh sách tin tức
type NewsConfig = {
  title: string
  count: number
  categoryId: string | null
  showViewAll: boolean
}

// Thư viện ảnh
type GalleryConfig = {
  title: string
  columns: 3 | 4
  images: { id: string; url: string; alt: string }[]
}

// Video
type VideoConfig = {
  title: string
  videoUrl: string
  thumbnail: string
  autoplay: boolean
}

// Liên hệ + bản đồ
type ContactConfig = {
  title: string
  address: string
  phone: string
  email: string
  workingHours: string
  googleMapsEmbed: string
  showForm: boolean
}

// Đội ngũ bác sĩ — chỉ tham chiếu id, dữ liệu thật lấy từ model Doctor
type TeamConfig = {
  title: string
  columns: 3 | 4
  doctorIds: string[]
}

// FAQ
type FAQConfig = {
  title: string
  items: { id: string; question: string; answer: string }[]
}

// Thống kê / Con số
type StatsConfig = {
  title: string
  items: {
    id: string
    number: string
    label: string
    icon: string
    color: string
  }[]
}

// Đối tác
type PartnersConfig = {
  title: string
  logos: { id: string; url: string; alt: string; link: string }[]
  autoScroll: boolean
}

// Thông báo
type AnnouncementConfig = {
  text: string
  backgroundColor: string
  textColor: string
  link: string
  visible: boolean
}

type SectionType =
  | "hero"
  | "service_grid"
  | "text_image"
  | "news"
  | "gallery"
  | "video"
  | "contact"
  | "team"
  | "faq"
  | "stats"
  | "partners"
  | "announcement"

type Section = {
  id: string
  type: SectionType
  order: number
  visible: boolean
  config: HeroConfig | ServiceGridConfig | TextImageConfig | NewsConfig
    | GalleryConfig | VideoConfig | ContactConfig | TeamConfig
    | FAQConfig | StatsConfig | PartnersConfig | AnnouncementConfig
}
```

---

## 7. SERVER ACTIONS

```typescript
// actions/page.actions.ts
"use server"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function getPages() {}
export async function getPageWithSections(id: string) {}
export async function createPage(data: { name: string; slug: string }) {}
export async function updatePageSections(pageId: string, sections: Section[]) {}
export async function addSection(pageId: string, type: SectionType) {}
export async function updateSectionConfig(sectionId: string, config: object) {}
export async function deleteSection(sectionId: string) {}
export async function toggleSectionVisible(sectionId: string) {}
export async function publishPage(pageId: string) {}
```

```typescript
// actions/post.actions.ts
"use server"

export async function getPosts(filters?: { status?: string; categoryId?: string }) {}
export async function getPostBySlug(slug: string) {}
export async function createPost(data: PostFormData) {}
export async function updatePost(id: string, data: PostFormData) {}
export async function deletePost(id: string) {}
export async function publishPost(id: string) {}
export async function incrementPostView(id: string) {}
```

```typescript
// actions/menu.actions.ts
"use server"

export async function getMenuByPosition(position: "HEADER" | "FOOTER" | "MOBILE") {}
export async function createMenuItem(data: MenuItemFormData) {}
export async function updateMenuItem(id: string, data: MenuItemFormData) {}
export async function deleteMenuItem(id: string) {} // Xóa kèm toàn bộ con
export async function reorderMenuItems(position: string, items: { id: string; order: number; parentId: string | null }[]) {}
```

```typescript
// actions/doctor.actions.ts
"use server"

export async function getDoctors(filters?: { specialtyId?: string; active?: boolean }) {}
export async function getDoctorById(id: string) {}
export async function createDoctor(data: DoctorFormData) {}
export async function updateDoctor(id: string, data: DoctorFormData) {}
export async function deleteDoctor(id: string) {}
export async function toggleDoctorFeatured(id: string) {}
export async function getSpecialties() {}
```

```typescript
// actions/account.actions.ts
"use server"

export async function getUsers() {}
export async function getUserById(id: string) {}
export async function createUser(data: UserFormData) {}
export async function updateUser(id: string, data: UserFormData) {}
export async function updateUserPermissions(id: string, permissions: Record<string, string[]>) {}
export async function toggleUserStatus(id: string) {} // Khóa/Mở khóa
export async function deleteUser(id: string) {}
export async function changePassword(id: string, currentPassword: string, newPassword: string) {}
export async function getActivityLogs(userId: string) {}
export async function updateProfile(id: string, data: { name: string; phone?: string; avatar?: string }) {}
```

```typescript
// actions/setting.actions.ts
"use server"

export async function getSetting(key: string): Promise<string | null> {}
export async function getSettings(keys: string[]): Promise<Record<string, string>> {}
export async function saveSetting(key: string, value: string) {}
export async function saveSettings(data: Record<string, string>) {}
```

---

## 8. CÁC SETTING KEYS

```typescript
const SETTING_KEYS = {
  SITE_NAME:        "site_name",
  SITE_SLOGAN:      "site_slogan",
  SITE_DESCRIPTION: "site_description",
  SITE_LOGO:        "site_logo",
  SITE_FAVICON:     "site_favicon",
  CONTACT_ADDRESS:  "contact_address",
  CONTACT_PHONE:    "contact_phone",
  CONTACT_EMAIL:    "contact_email",
  CONTACT_MAPS:     "contact_maps_embed",
  WORKING_HOURS:    "working_hours",

  PRIMARY_COLOR:    "primary_color",
  SECONDARY_COLOR:  "secondary_color",
  FONT_FAMILY:      "font_family",
  BORDER_RADIUS:    "border_radius",

  SOCIAL_FACEBOOK:  "social_facebook",
  SOCIAL_YOUTUBE:   "social_youtube",
  SOCIAL_ZALO:      "social_zalo",
  SOCIAL_TIKTOK:    "social_tiktok",
  SOCIAL_INSTAGRAM: "social_instagram",

  SEO_TITLE:        "seo_title",
  SEO_DESCRIPTION:  "seo_description",
  GA_ID:            "google_analytics_id",
  FB_PIXEL:         "facebook_pixel_id",

  ANNOUNCEMENT_TEXT:    "announcement_text",
  ANNOUNCEMENT_VISIBLE: "announcement_visible",
  ANNOUNCEMENT_LINK:    "announcement_link",
}
```

---

## 9. MIDDLEWARE (Bảo vệ /admin và /account)

```typescript
// middleware.ts

import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const isProtectedRoute =
    req.nextUrl.pathname.startsWith("/admin") ||
    req.nextUrl.pathname.startsWith("/account")
  const isLoggedIn = !!req.auth

  if (isProtectedRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url))
  }
})

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"]
}
```

---

## 10. LANDING PAGE — RENDER SECTION ĐỘNG

```typescript
// components/landing/SectionRenderer.tsx

import HeroBanner from "./sections/HeroBanner"
import ServiceGrid from "./sections/ServiceGrid"
import DoctorTeam from "./sections/DoctorTeam"
// ... import tất cả section components
import { prisma } from "@/lib/prisma"

export default async function SectionRenderer({ section }: { section: Section }) {
  if (!section.visible) return null

  switch (section.type) {
    case "hero":          return <HeroBanner config={section.config as HeroConfig} />
    case "service_grid":  return <ServiceGrid config={section.config as ServiceGridConfig} />
    case "text_image":    return <TextImage config={section.config as TextImageConfig} />
    case "news":          return <NewsList config={section.config as NewsConfig} />
    case "gallery":       return <Gallery config={section.config as GalleryConfig} />
    case "video":         return <VideoSection config={section.config as VideoConfig} />
    case "contact":       return <ContactMap config={section.config as ContactConfig} />
    case "team": {
      const cfg = section.config as TeamConfig
      const doctors = await prisma.doctor.findMany({
        where: { id: { in: cfg.doctorIds }, active: true },
        include: { specialty: true },
      })
      return <DoctorTeam title={cfg.title} columns={cfg.columns} doctors={doctors} />
    }
    case "faq":           return <FAQ config={section.config as FAQConfig} />
    case "stats":         return <Stats config={section.config as StatsConfig} />
    case "partners":      return <Partners config={section.config as PartnersConfig} />
    case "announcement":  return <Announcement config={section.config as AnnouncementConfig} />
    default:              return null
  }
}
```

```typescript
// app/(landing)/page.tsx

import { prisma } from "@/lib/prisma"
import SectionRenderer from "@/components/landing/SectionRenderer"

export default async function HomePage() {
  const page = await prisma.page.findUnique({
    where: { slug: "trang-chu" },
    include: {
      sections: { orderBy: { order: "asc" } }
    }
  })

  if (!page) return <div>Trang chưa được tạo</div>

  return (
    <main>
      {page.sections.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </main>
  )
}
```

---

## 11. UPLOADTHING CONFIG

```typescript
// lib/uploadthing.ts

import { createUploadthing, type FileRouter } from "uploadthing/next"
import { prisma } from "@/lib/prisma"

const f = createUploadthing()

export const ourFileRouter = {
  imageUploader: f({ image: { maxFileSize: "8MB", maxFileCount: 10 } })
    .middleware(async () => {
      // Kiểm tra auth ở đây
      return {}
    })
    .onUploadComplete(async ({ file }) => {
      await prisma.media.create({
        data: {
          filename: file.name,
          url: file.url,
          type: "IMAGE",
          size: file.size,
        }
      })
    }),

  videoUploader: f({ video: { maxFileSize: "256MB", maxFileCount: 1 } })
    .middleware(async () => ({}))
    .onUploadComplete(async ({ file }) => {
      await prisma.media.create({
        data: {
          filename: file.name,
          url: file.url,
          type: "VIDEO",
          size: file.size,
        }
      })
    }),
} satisfies FileRouter
```

---

## 12. KHỞI TẠO DỮ LIỆU MẶC ĐỊNH (Seed)

```typescript
// prisma/seed.ts
// Chạy: npx prisma db seed

import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const DEFAULT_PERMISSIONS = {
  pages: ["view", "create", "edit", "delete"],
  posts: ["view", "create", "edit", "delete"],
  media: ["view", "create", "edit", "delete"],
  menu: ["view", "create", "edit", "delete"],
  doctors: ["view", "create", "edit", "delete"],
  settings: ["view", "edit"],
  users: ["view", "create", "edit", "delete"],
}

async function main() {
  // Tài khoản admin mặc định
  await prisma.user.upsert({
    where: { email: "admin@benhvien.vn" },
    update: {},
    create: {
      email: "admin@benhvien.vn",
      password: await bcrypt.hash("Admin@123", 10),
      name: "Quản trị viên",
      role: "ADMIN",
      status: "ACTIVE",
      permissions: DEFAULT_PERMISSIONS,
    }
  })

  // Menu 3 vị trí
  for (const position of ["HEADER", "FOOTER", "MOBILE"] as const) {
    await prisma.menu.upsert({
      where: { position },
      update: {},
      create: { position }
    })
  }

  // Chuyên khoa mặc định
  const specialties = ["Nhi khoa", "Sản khoa", "Nội tổng hợp", "Ngoại khoa", "Tai Mũi Họng"]
  for (const name of specialties) {
    await prisma.specialty.upsert({
      where: { slug: name.toLowerCase().replace(/ /g, "-") },
      update: {},
      create: { name, slug: name.toLowerCase().replace(/ /g, "-") }
    })
  }

  // Trang chủ mặc định
  await prisma.page.upsert({
    where: { slug: "trang-chu" },
    update: {},
    create: {
      name: "Trang chủ",
      slug: "trang-chu",
      status: "PUBLISHED",
      sections: {
        create: [
          { type: "announcement", order: 0, visible: true, config: { text: "Chào mừng đến với Bệnh viện Nhi Hải Dương", visible: true, backgroundColor: "#fff3cd", textColor: "#856404", link: "" } },
          { type: "hero", order: 1, visible: true, config: { title: "BỆNH VIỆN NHI HẢI DƯƠNG", subtitle: "Sức khỏe trẻ thơ - Sứ mệnh của chúng tôi", backgroundImage: "", overlayColor: "#003366", overlayOpacity: 60, height: "lg", cta1Label: "Đặt lịch khám", cta1Link: "/dat-kham", cta2Label: "Tìm hiểu thêm", cta2Link: "/gioi-thieu" } },
          { type: "service_grid", order: 2, visible: true, config: { title: "TIỆN ÍCH", columns: 3, items: [] } },
          { type: "news", order: 3, visible: true, config: { title: "TIN TỨC - SỰ KIỆN", count: 3, categoryId: null, showViewAll: true } },
        ]
      }
    }
  })

  // Chuyên mục bài viết mặc định
  const categories = ["Tin tức", "Thông báo", "Sự kiện", "Sức khỏe", "Tuyển dụng", "Văn bản pháp quy"]
  for (const name of categories) {
    await prisma.category.upsert({
      where: { slug: name.toLowerCase().replace(/ /g, "-") },
      update: {},
      create: { name, slug: name.toLowerCase().replace(/ /g, "-") }
    })
  }

  // Cài đặt mặc định
  const defaultSettings = {
    site_name: "Bệnh viện Nhi Hải Dương",
    site_slogan: "Sức khỏe trẻ thơ - Sứ mệnh của chúng tôi",
    primary_color: "#0066cc",
    secondary_color: "#ff6600",
    font_family: "Be Vietnam Pro",
    border_radius: "rounded",
    contact_phone: "0969.948.115",
    contact_email: "bvnhihaiduong@gmail.com",
  }

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value }
    })
  }

  console.log("✅ Seed thành công!")
}

main().catch(console.error).finally(() => prisma.$disconnect())
```

---

## 13. THỨ TỰ THỰC HIỆN CHO CLAUDE CODE AGENT

```
PHASE 1 — SETUP DỮ LIỆU
─────────────────────────────────
[ ] 1. Cài các thư viện backend/data còn thiếu (mục 3.1)
[ ] 2. Tạo file .env với đúng keys
[ ] 3. Setup Prisma schema đầy đủ (mục 5) — bao gồm Doctor, Specialty,
       ActivityLog, permissions Json trên User
[ ] 4. Chạy: npx prisma generate && npx prisma db push
[ ] 5. Chạy: npx prisma db seed
[ ] 6. types/index.ts — đồng bộ toàn bộ type với schema Prisma

PHASE 2 — AUTH THẬT
─────────────────────────────────
[ ] 7. lib/prisma.ts — Prisma singleton
[ ] 8. lib/auth.ts — NextAuth config, kiểm tra version ổn định trước khi cài
[ ] 9. middleware.ts — bảo vệ /admin và /account
[ ] 10. Nối trang login vào NextAuth thật (thay mock validation hiện có)

PHASE 3 — SERVER ACTIONS
─────────────────────────────────
[ ] 11. actions/page.actions.ts
[ ] 12. actions/post.actions.ts
[ ] 13. actions/menu.actions.ts
[ ] 14. actions/doctor.actions.ts
[ ] 15. actions/account.actions.ts
[ ] 16. actions/setting.actions.ts

PHASE 4 — NỐI DỮ LIỆU THẬT VÀO UI ĐÃ CÓ
─────────────────────────────────
[ ] 17. Trang Dashboard — thay số liệu mẫu bằng query Prisma thật
[ ] 18. Trang Pages + Page Builder — nối addSection/updatePageSections/publishPage
[ ] 19. Trang Posts + Editor bài viết — nối createPost/updatePost, TipTap lưu HTML thật
[ ] 20. Trang Media — nối Uploadthing thật, lưu vào model Media
[ ] 21. Trang Menu — nối getMenuByPosition/reorderMenuItems (thay state mẫu menusByPosition)
[ ] 22. Trang Doctors — nối CRUD thật, thay data mẫu
[ ] 23. Trang Account & Profile — nối CRUD user, permissions, activity log thật
[ ] 24. Trang Settings — nối getSettings/saveSettings

PHASE 5 — LANDING PAGE PUBLIC
─────────────────────────────────
[ ] 25. Tạo tất cả section components (mục 6), lấy dữ liệu qua props từ SectionRenderer
[ ] 26. components/landing/SectionRenderer.tsx — bao gồm nhánh "team" query Doctor
[ ] 27. components/landing/Header.tsx, Footer.tsx — lấy menu HEADER/FOOTER thật
[ ] 28. app/(landing)/layout.tsx, page.tsx
[ ] 29. app/(landing)/tin-tuc/page.tsx, [slug]/page.tsx

PHASE 6 — UPLOAD & MEDIA
─────────────────────────────────
[ ] 30. lib/uploadthing.ts
[ ] 31. app/api/uploadthing/route.ts
[ ] 32. Nối MediaPicker (modal chọn ảnh) vào các form đang cần (Hero, avatar bác sĩ...)

PHASE 7 — HOÀN THIỆN
─────────────────────────────────
[ ] 33. Loading states (Skeleton UI) cho mọi trang có fetch dữ liệu
[ ] 34. Error handling toàn bộ Server Actions (try/catch + thông báo tiếng Việt)
[ ] 35. Toast notifications cho mọi hành động thêm/sửa/xóa
[ ] 36. Responsive mobile tất cả trang
[ ] 37. SEO metadata (generateMetadata) cho landing page + bài viết
[ ] 38. Kiểm thử toàn bộ flow bằng Playwright trên build production
       (không chỉ dừng ở build pass)
```

---

## 14. QUY TẮC QUAN TRỌNG CHO CLAUDE CODE AGENT

```
1. LUÔN dùng TypeScript, không dùng JavaScript thuần
2. LUÔN dùng Server Actions cho form submit, không tạo REST API riêng
   (trừ route Uploadthing và NextAuth bắt buộc phải là route handler)
3. LUÔN dùng "use server" và "use client" đúng chỗ — mặc định Server
   Component, chỉ thêm "use client" cho phần có state/interactivity
4. LUÔN revalidatePath sau khi thay đổi data
5. LUÔN xử lý loading state và error state
6. KHÔNG hardcode data — tất cả lấy từ DB qua Prisma
7. KHÔNG dùng any trong TypeScript
8. KHÔNG viết lại component UI đã có nếu không cần thiết — ưu tiên nối
   dữ liệu thật vào component hiện tại, chỉ sửa phần logic/data-fetching
9. Tên file/route: tiếng Anh, PascalCase cho components, camelCase cho
   utils/actions, kebab-case cho route folder
10. Phong cách UI: màu xanh dương #0066cc, font rõ ràng, bệnh viện Việt Nam
11. Ảnh placeholder dùng picsum.photos khi chưa có ảnh thật
12. Tất cả text UI dùng tiếng Việt
13. Mọi DndContext (drag-drop) phải có id cố định, tránh hydration mismatch
14. Mọi modal xác nhận xóa dùng chung 1 component ConfirmDeleteDialog,
    không dùng window.confirm
15. Sau mỗi phase, chạy npm run build (không ignoreBuildErrors) và kiểm
    thử bằng Playwright trên bản build production trước khi qua phase tiếp theo
```

---

## 15. LỆNH THƯỜNG DÙNG

```bash
# Dev
npm run dev

# Build kiểm tra lỗi
npm run build
npm run start   # Test bản production thật

# Prisma
npx prisma generate
npx prisma db push
npx prisma db seed
npx prisma studio

# Deploy (sau khi push GitHub)
# Vercel tự động build khi push lên main branch
```

---

**Tài liệu này phản ánh đúng hiện trạng 12 màn hình UI đã hoàn thiện và bổ sung đầy đủ phần dữ liệu/backend còn thiếu (Doctor, Specialty, ActivityLog, permissions, menu theo vị trí). Đủ để Claude Code Agent tiếp tục từ đây đến khi hoàn chỉnh.** 🚀
