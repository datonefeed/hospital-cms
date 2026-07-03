import { StatCard } from '@/components/admin/stat-card'
import { RecentPosts } from '@/components/admin/recent-posts'
import { QuickActions } from '@/components/admin/quick-actions'
import { ActivityLog } from '@/components/admin/activity-log'
import { prisma } from '@/lib/prisma'

export default async function AdminDashboard() {
  const [pageCount, postCount, mediaCount, viewsAgg, recentPosts, recentActivity] = await Promise.all([
    prisma.page.count(),
    prisma.post.count(),
    prisma.media.count(),
    prisma.post.aggregate({ _sum: { views: true } }),
    prisma.post.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { category: true } }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { user: { select: { name: true } } },
    }),
  ])

  const stats = [
    { icon: '📄', title: 'Tổng số trang', value: pageCount },
    { icon: '📰', title: 'Tổng bài viết', value: postCount },
    { icon: '🖼️', title: 'File media', value: mediaCount },
    { icon: '👁️', title: 'Tổng lượt xem', value: (viewsAgg._sum.views ?? 0).toLocaleString('vi-VN') },
  ]

  return (
    <div className="space-y-8">
      {/* Stats Row */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Tổng quan</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <StatCard key={idx} icon={stat.icon} title={stat.title} value={stat.value} />
          ))}
        </div>
      </div>

      {/* Content Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Posts - 60% width */}
        <div className="lg:col-span-2">
          <RecentPosts posts={recentPosts} />
        </div>

        {/* Right Sidebar - 40% width */}
        <div className="space-y-6">
          <QuickActions />
          <ActivityLog activities={recentActivity} />
        </div>
      </div>
    </div>
  )
}
