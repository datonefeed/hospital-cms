'use client'

import { toast } from 'sonner'
import { usePageBuilder } from '@/contexts/page-builder-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Eye, Loader2, Save } from 'lucide-react'

interface BuilderTopbarProps {
  onBack?: () => void
}

export function BuilderTopbar({ onBack }: BuilderTopbarProps) {
  const { pageName, setPageName, pageSlug, saving, save } = usePageBuilder()

  const handlePreview = () => {
    if (pageSlug === 'trang-chu') {
      window.open('/', '_blank')
    } else {
      toast.info('Trang này chưa có route công khai riêng — hiện chỉ Trang chủ được hiển thị công khai.')
    }
  }

  const handleSave = async () => {
    await save()
  }

  return (
    <div className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-50 shadow-sm">
      {/* Left */}
      <div className="flex items-center gap-4 flex-1">
        <Button variant="ghost" size="sm" onClick={onBack} className="h-8 w-8 p-0">
          <ArrowLeft size={20} />
        </Button>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Chỉnh sửa:</span>
          <Input
            value={pageName}
            onChange={(e) => setPageName(e.target.value)}
            className="h-8 text-sm max-w-xs"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={handlePreview} className="gap-2">
          <Eye size={16} />
          Xem trước
        </Button>
        <Button size="sm" onClick={handleSave} disabled={saving} className="gap-2 bg-primary hover:bg-primary/90">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? 'Đang lưu...' : 'Lưu'}
        </Button>
      </div>
    </div>
  )
}
