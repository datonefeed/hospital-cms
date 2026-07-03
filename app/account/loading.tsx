import { Loader2 } from 'lucide-react'

export default function AccountLoading() {
  return (
    <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
      <Loader2 className="mr-2 animate-spin" size={20} />
      Đang tải...
    </div>
  )
}
