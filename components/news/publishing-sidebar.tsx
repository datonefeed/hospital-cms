'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

interface PublishingSidebarProps {
  status: 'draft' | 'published' | 'scheduled'
  publishDate: string
  publishTime: string
  onStatusChange: (status: 'draft' | 'published' | 'scheduled') => void
  onPublishDateChange: (date: string) => void
  onPublishTimeChange: (time: string) => void
  onPublish: () => void
}

export function PublishingSidebar({
  status,
  publishDate,
  publishTime,
  onStatusChange,
  onPublishDateChange,
  onPublishTimeChange,
  onPublish,
}: PublishingSidebarProps) {
  return (
    <div>
      {/* Publishing Card */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4">Xuất bản</h3>

        <div className="space-y-4">
          {/* Status */}
          <div>
            <Label htmlFor="status" className="text-sm font-medium">
              Trạng thái
            </Label>
            <select
              id="status"
              value={status}
              onChange={(e) => onStatusChange(e.target.value as any)}
              className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-[#0066cc] focus:ring-1 focus:ring-[#0066cc]"
            >
              <option value="draft">Nháp</option>
              <option value="published">Đã đăng</option>
              <option value="scheduled">Lên lịch</option>
            </select>
          </div>

          {/* Ngày giờ hẹn — chỉ hiện khi Lên lịch (bài tự đăng đúng thời điểm này) */}
          {status === 'scheduled' && (
            <div className="space-y-2 rounded-lg bg-blue-50 p-3">
              <Label htmlFor="publish-date" className="text-sm font-medium">
                Ngày đăng dự kiến
              </Label>
              <input
                id="publish-date"
                type="date"
                value={publishDate}
                onChange={(e) => onPublishDateChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-[#0066cc]"
              />

              <Label htmlFor="publish-time" className="text-sm font-medium">
                Giờ đăng
              </Label>
              <input
                id="publish-time"
                type="time"
                value={publishTime}
                onChange={(e) => onPublishTimeChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-[#0066cc]"
              />
              <p className="text-xs text-gray-500">Bài sẽ tự động hiển thị công khai đúng thời điểm này.</p>
            </div>
          )}

          {/* Publish Button */}
          <Button
            onClick={onPublish}
            className="w-full bg-[#0066cc] hover:bg-[#0052a3] text-white"
          >
            Đăng bài
          </Button>
        </div>
      </div>
    </div>
  )
}
