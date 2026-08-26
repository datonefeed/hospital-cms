'use client'

import { Pin, Megaphone, Star } from 'lucide-react'

interface PriorityCardProps {
  pinned: boolean
  onPinnedChange: (value: boolean) => void
  featured: boolean
  onFeaturedChange: (value: boolean) => void
  /** yyyy-mm-dd hoặc '' (không lên banner) */
  bannerUntil: string
  onBannerUntilChange: (value: string) => void
}

function isoAfterDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

export function PriorityCard({
  pinned,
  onPinnedChange,
  featured,
  onFeaturedChange,
  bannerUntil,
  onBannerUntilChange,
}: PriorityCardProps) {
  const bannerOn = !!bannerUntil
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="p-6 border-b border-gray-200 space-y-4">
      <h3 className="font-semibold text-gray-900">Ưu tiên hiển thị</h3>

      {/* Ghim lên đầu danh sách */}
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={pinned}
          onChange={(e) => onPinnedChange(e.target.checked)}
          className="mt-1 h-4 w-4 accent-primary"
        />
        <span>
          <span className="flex items-center gap-1.5 text-sm font-medium text-gray-800">
            <Pin size={15} /> Ghim lên đầu danh sách tin
          </span>
          <span className="block text-xs text-gray-500 mt-0.5">
            Bài hiện ở đầu mục Tin tức, kèm nhãn &quot;Nổi bật&quot;.
          </span>
        </span>
      </label>

      {/* Bài viết nổi bật (bài LỚN trong mục Tin nổi bật) */}
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={featured}
          onChange={(e) => onFeaturedChange(e.target.checked)}
          className="mt-1 h-4 w-4 accent-primary"
        />
        <span>
          <span className="flex items-center gap-1.5 text-sm font-medium text-gray-800">
            <Star size={15} /> Bài viết nổi bật
          </span>
          <span className="block text-xs text-gray-500 mt-0.5">
            Làm bài LỚN (chính) trong mục &quot;Tin nổi bật&quot; ở trang chủ.
          </span>
        </span>
      </label>

      {/* Đưa lên banner trang chủ */}
      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={bannerOn}
            onChange={(e) => onBannerUntilChange(e.target.checked ? isoAfterDays(7) : '')}
            className="mt-1 h-4 w-4 accent-primary"
          />
          <span>
            <span className="flex items-center gap-1.5 text-sm font-medium text-gray-800">
              <Megaphone size={15} /> Đưa lên banner trang chủ
            </span>
            <span className="block text-xs text-gray-500 mt-0.5">
              Hiện trên banner trang chủ (dùng ảnh đại diện), tự ẩn khi hết hạn.
            </span>
          </span>
        </label>

        {bannerOn && (
          <div className="mt-3 ml-7">
            <label className="text-xs font-medium text-gray-700 mb-1 block">Hiện đến hết ngày</label>
            <input
              type="date"
              value={bannerUntil}
              min={today}
              onChange={(e) => onBannerUntilChange(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-gray-500 mt-1">⚠️ Nhớ chọn ảnh đại diện — banner dùng ảnh đó.</p>
          </div>
        )}
      </div>
    </div>
  )
}
