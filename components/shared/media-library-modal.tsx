'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Loader2, Upload } from 'lucide-react'
import type { Media } from '@prisma/client'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { getMedia } from '@/actions/media.actions'
import { uploadLocalFiles } from '@/lib/local-upload'

interface MediaLibraryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (url: string) => void
}

/** Modal chọn ảnh dùng chung — chọn từ thư viện Media thật hoặc tải ảnh mới lên. */
export function MediaLibraryModal({ open, onOpenChange, onSelect }: MediaLibraryModalProps) {
  const [tab, setTab] = useState<'library' | 'upload'>('library')
  const [media, setMedia] = useState<Media[] | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    if (open) {
      setTab('library')
      setMedia(null)
      getMedia()
        .then(setMedia)
        .catch(() => toast.error('Không thể tải thư viện ảnh.'))
    }
  }, [open])

  const handleUpload = async (file: File) => {
    setIsUploading(true)
    try {
      const uploaded = await uploadLocalFiles([file])
      if (uploaded[0]) {
        onSelect(uploaded[0].url)
        onOpenChange(false)
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Tải ảnh lên thất bại. Vui lòng thử lại.')
    } finally {
      setIsUploading(false)
    }
  }

  const images = media?.filter((m) => m.type === 'IMAGE') ?? []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Chọn ảnh</DialogTitle>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => setTab(v as 'library' | 'upload')}>
          <TabsList>
            <TabsTrigger value="library">Thư viện</TabsTrigger>
            <TabsTrigger value="upload">Tải lên</TabsTrigger>
          </TabsList>

          <TabsContent value="library">
            {media === null ? (
              <p className="text-sm text-gray-400 py-8 text-center">Đang tải thư viện...</p>
            ) : images.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">Chưa có ảnh nào trong thư viện.</p>
            ) : (
              <div className="grid grid-cols-4 gap-3 max-h-96 overflow-y-auto py-2">
                {images.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.url)
                      onOpenChange(false)
                    }}
                    className="aspect-square rounded-md overflow-hidden border border-gray-200 hover:ring-2 hover:ring-primary transition"
                    title={item.filename}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt={item.filename} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upload">
            <div className="py-4">
              <Label htmlFor="media-modal-upload" className="cursor-pointer">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center hover:border-gray-400 transition">
                  {isUploading ? (
                    <Loader2 size={32} className="mx-auto text-primary animate-spin" />
                  ) : (
                    <Upload size={32} className="mx-auto text-primary" />
                  )}
                  <p className="mt-2 text-sm font-medium text-gray-900">
                    {isUploading ? 'Đang tải lên...' : 'Nhấn để chọn ảnh từ máy tính'}
                  </p>
                </div>
              </Label>
              <input
                id="media-modal-upload"
                type="file"
                accept="image/*"
                className="hidden"
                disabled={isUploading}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleUpload(file)
                  e.target.value = ''
                }}
              />
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
