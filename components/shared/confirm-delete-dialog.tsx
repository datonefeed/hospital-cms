'use client'

import { AlertTriangle } from 'lucide-react'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface ConfirmDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Vd: `Bạn có chắc muốn xóa bác sĩ "Nguyễn Văn A"?` — component tự thêm phần cảnh báo chung phía sau. */
  message: string
  onConfirm: () => void
  confirmLabel?: string
}

/** Modal xác nhận xóa dùng chung cho toàn bộ project — không dùng window.confirm (quy tắc 14). */
export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  message,
  onConfirm,
  confirmLabel = 'Xác nhận xóa',
}: ConfirmDeleteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm" showCloseButton={false}>
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="text-red-600" size={24} />
          </div>
          <p className="text-sm text-foreground">
            {message} Hành động này không thể hoàn tác.
          </p>
        </div>
        <DialogFooter className="sm:justify-center">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
