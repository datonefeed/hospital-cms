import { AdminShell } from '@/components/admin/admin-shell'

// Toàn bộ /admin/* đọc dữ liệu Prisma trực tiếp trong Server Component — luôn cần
// render động theo từng request, không được prerender tĩnh lúc build (dữ liệu sẽ
// "đóng băng" tới lần build kế tiếp nếu không có dòng này).
export const dynamic = 'force-dynamic'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AdminShell>{children}</AdminShell>
}
