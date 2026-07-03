// prisma/seed.ts
// Chạy: npx prisma db seed

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import { slugifyVi } from '../lib/unique-slug'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const DEFAULT_PERMISSIONS = {
  pages: ['view', 'create', 'edit', 'delete'],
  posts: ['view', 'create', 'edit', 'delete'],
  media: ['view', 'create', 'edit', 'delete'],
  menu: ['view', 'create', 'edit', 'delete'],
  doctors: ['view', 'create', 'edit', 'delete'],
  settings: ['view', 'edit'],
  users: ['view', 'create', 'edit', 'delete'],
}

async function main() {
  // Tài khoản admin mặc định
  await prisma.user.upsert({
    where: { email: 'admin@benhvien.vn' },
    update: {},
    create: {
      email: 'admin@benhvien.vn',
      password: await bcrypt.hash('Admin@123', 10),
      name: 'Quản trị viên',
      role: 'ADMIN',
      status: 'ACTIVE',
      permissions: DEFAULT_PERMISSIONS,
    },
  })

  // Menu 3 vị trí
  for (const position of ['HEADER', 'FOOTER', 'MOBILE'] as const) {
    await prisma.menu.upsert({
      where: { position },
      update: {},
      create: { position },
    })
  }

  // Chuyên khoa mặc định
  const specialties = ['Nhi khoa', 'Sản khoa', 'Nội tổng hợp', 'Ngoại khoa', 'Tai Mũi Họng']
  for (const name of specialties) {
    const slug = slugifyVi(name)
    await prisma.specialty.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    })
  }

  // Trang chủ mặc định
  await prisma.page.upsert({
    where: { slug: 'trang-chu' },
    update: {},
    create: {
      name: 'Trang chủ',
      slug: 'trang-chu',
      status: 'PUBLISHED',
      sections: {
        create: [
          {
            type: 'announcement',
            order: 0,
            visible: true,
            config: {
              text: 'Chào mừng đến với Bệnh viện Nhi Hải Dương',
              visible: true,
              backgroundColor: '#fff3cd',
              textColor: '#856404',
              link: '',
            },
          },
          {
            type: 'hero',
            order: 1,
            visible: true,
            config: {
              title: 'BỆNH VIỆN NHI HẢI DƯƠNG',
              subtitle: 'Sức khỏe trẻ thơ - Sứ mệnh của chúng tôi',
              backgroundImage: '',
              overlayColor: '#003366',
              overlayOpacity: 60,
              height: 'lg',
              cta1Label: 'Đặt lịch khám',
              cta1Link: '/dat-kham',
              cta2Label: 'Tìm hiểu thêm',
              cta2Link: '/gioi-thieu',
            },
          },
          {
            type: 'service_grid',
            order: 2,
            visible: true,
            config: { title: 'TIỆN ÍCH', columns: 3, items: [] },
          },
          {
            type: 'news',
            order: 3,
            visible: true,
            config: { title: 'TIN TỨC - SỰ KIỆN', count: 3, categoryId: null, showViewAll: true },
          },
        ],
      },
    },
  })

  // Chuyên mục bài viết mặc định
  const categories = ['Tin tức', 'Thông báo', 'Sự kiện', 'Sức khỏe', 'Tuyển dụng', 'Văn bản pháp quy']
  for (const name of categories) {
    const slug = slugifyVi(name)
    await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    })
  }

  // Cài đặt mặc định
  const defaultSettings: Record<string, string> = {
    site_name: 'Bệnh viện Nhi Hải Dương',
    site_slogan: 'Sức khỏe trẻ thơ - Sứ mệnh của chúng tôi',
    primary_color: '#0066cc',
    secondary_color: '#ff6600',
    font_family: 'Be Vietnam Pro',
    border_radius: 'rounded',
    contact_phone: '0969.948.115',
    contact_email: 'bvnhihaiduong@gmail.com',
  }

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    })
  }

  console.log('✅ Seed thành công!')
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
