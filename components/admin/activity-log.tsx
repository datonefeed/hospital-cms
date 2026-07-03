import type { ActivityLog as ActivityLogRow } from '@prisma/client'

interface ActivityLogProps {
  activities: (ActivityLogRow & { user: { name: string } | null })[]
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'vừa xong'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} phút trước`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} giờ trước`
  const days = Math.floor(hours / 24)
  return `${days} ngày trước`
}

export function ActivityLog({ activities }: ActivityLogProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Hoạt động gần đây</h3>
      {activities.length === 0 ? (
        <p className="text-sm text-gray-500">Chưa có hoạt động nào.</p>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => {
            const name = activity.user?.name ?? 'Người dùng đã xóa'
            return (
              <div
                key={activity.id}
                className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0066cc] to-[#ff9900] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">{name}</span>: {activity.action}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{timeAgo(activity.createdAt)}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
