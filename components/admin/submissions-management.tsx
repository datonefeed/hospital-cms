'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Check, RotateCcw, Trash2, Phone, CalendarPlus, MessageSquare } from 'lucide-react'
import type { Submission } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { setSubmissionStatus, deleteSubmission } from '@/actions/submission.actions'

type Filter = 'ALL' | 'APPOINTMENT' | 'FEEDBACK' | 'NEW'

export function SubmissionsManagement({ initial }: { initial: Submission[] }) {
  const [items, setItems] = useState<Submission[]>(initial)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [toDelete, setToDelete] = useState<Submission | null>(null)

  const filtered = items.filter((s) => {
    if (filter === 'ALL') return true
    if (filter === 'NEW') return s.status === 'NEW'
    return s.type === filter
  })
  const newCount = items.filter((s) => s.status === 'NEW').length

  const toggleStatus = async (s: Submission) => {
    const handled = s.status !== 'HANDLED'
    setItems((prev) => prev.map((it) => (it.id === s.id ? { ...it, status: handled ? 'HANDLED' : 'NEW' } : it)))
    try {
      await setSubmissionStatus(s.id, handled)
    } catch {
      toast.error('Không cập nhật được trạng thái.')
    }
  }

  const remove = async (s: Submission) => {
    setItems((prev) => prev.filter((it) => it.id !== s.id))
    try {
      await deleteSubmission(s.id)
      toast.success('Đã xóa liên hệ.')
    } catch {
      toast.error('Không xóa được. Vui lòng tải lại trang.')
    }
  }

  const tabs: Array<{ key: Filter; label: string }> = [
    { key: 'ALL', label: `Tất cả (${items.length})` },
    { key: 'NEW', label: `Chưa xử lý (${newCount})` },
    { key: 'APPOINTMENT', label: 'Đăng ký khám' },
    { key: 'FEEDBACK', label: 'Góp ý' },
  ]

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Đăng ký & Góp ý</h1>
        <p className="text-sm text-gray-500 mt-1">Danh sách đăng ký khám và góp ý người dùng gửi từ website.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              filter === t.key ? 'bg-primary text-white border-primary' : 'border-gray-300 text-gray-700 hover:border-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-gray-400 py-12 text-center">Chưa có liên hệ nào.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => (
            <div
              key={s.id}
              className={`rounded-lg border p-4 ${s.status === 'NEW' ? 'border-primary/40 bg-blue-50/40' : 'border-gray-200 bg-white'}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${s.type === 'APPOINTMENT' ? 'bg-primary/10 text-primary' : 'bg-orange-100 text-orange-600'}`}>
                    {s.type === 'APPOINTMENT' ? <CalendarPlus size={18} /> : <MessageSquare size={18} />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{s.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${s.type === 'APPOINTMENT' ? 'bg-primary/10 text-primary' : 'bg-orange-100 text-orange-700'}`}>
                        {s.type === 'APPOINTMENT' ? 'Đăng ký khám' : 'Góp ý'}
                      </span>
                      {s.status === 'NEW' && <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600">Mới</span>}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                      <Phone size={13} /> {s.phone}
                    </div>
                    {s.childName && <p className="text-sm text-gray-600 mt-0.5">Tên bé: {s.childName}</p>}
                    {s.service && <p className="text-sm text-gray-600 mt-0.5">Dịch vụ: {s.service}</p>}
                    {s.unit && <p className="text-sm text-gray-600 mt-0.5">Đơn vị: {s.unit}</p>}
                    {s.message && <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{s.message}</p>}
                    <p className="text-xs text-gray-400 mt-1">{new Date(s.createdAt).toLocaleString('vi-VN')}</p>
                  </div>
                </div>
                <div className="flex flex-shrink-0 gap-1">
                  <Button variant="outline" size="sm" onClick={() => toggleStatus(s)} title={s.status === 'HANDLED' ? 'Đánh dấu chưa xử lý' : 'Đánh dấu đã xử lý'}>
                    {s.status === 'HANDLED' ? <RotateCcw size={15} /> : <Check size={15} />}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setToDelete(s)} className="text-red-600 hover:text-red-700">
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        message={toDelete ? `Bạn có chắc muốn xóa liên hệ của "${toDelete.name}"?` : ''}
        onConfirm={() => toDelete && remove(toDelete)}
      />
    </div>
  )
}
