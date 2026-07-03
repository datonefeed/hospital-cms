import { FileEdit, ImagePlus, LogIn, Settings, Trash2, Upload } from 'lucide-react'
import type { ActivityLog } from '@prisma/client'

const ICON_RULES: Array<{ match: (action: string) => boolean; icon: typeof LogIn; color: string }> = [
  { match: (a) => a.includes('Đăng nhập'), icon: LogIn, color: 'bg-blue-100 text-blue-600' },
  { match: (a) => a.includes('xuất bản') || a.includes('đăng bài'), icon: Upload, color: 'bg-green-100 text-green-600' },
  { match: (a) => a.includes('xóa') || a.includes('Xóa'), icon: Trash2, color: 'bg-red-100 text-red-600' },
  { match: (a) => a.includes('tải lên'), icon: ImagePlus, color: 'bg-purple-100 text-purple-600' },
  { match: (a) => a.includes('Cài đặt') || a.includes('cài đặt'), icon: Settings, color: 'bg-gray-100 text-gray-600' },
]

function resolveIcon(action: string) {
  return ICON_RULES.find((rule) => rule.match(action)) ?? { icon: FileEdit, color: 'bg-amber-100 text-amber-600' }
}

interface ActivityLogTabProps {
  logs: ActivityLog[]
}

export function ActivityLogTab({ logs }: ActivityLogTabProps) {
  if (logs.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">Chưa có hoạt động nào được ghi nhận.</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <ol className="space-y-6">
        {logs.map((entry, index) => {
          const { icon: Icon, color } = resolveIcon(entry.action)
          const isLast = index === logs.length - 1
          return (
            <li key={entry.id} className="relative flex gap-4 pb-6 last:pb-0">
              {!isLast && <span className="absolute top-9 left-4 h-full w-px -translate-x-1/2 bg-border" />}
              <div className={`z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${color}`}>
                <Icon size={16} />
              </div>
              <div className="flex-1 pt-1">
                <p className="text-sm text-foreground">{entry.action}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {entry.createdAt.toLocaleString('vi-VN')}
                  {entry.ip && <span> · IP: {entry.ip}</span>}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
