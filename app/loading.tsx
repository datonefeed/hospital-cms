import { Loader2 } from 'lucide-react'

export default function RootLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center text-muted-foreground">
      <Loader2 className="mr-2 animate-spin" size={20} />
      Đang tải...
    </div>
  )
}
