'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Phone, CalendarPlus, MessageCircle, MessageSquare, ArrowUp, Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { createAppointment, createFeedback } from '@/actions/submission.actions'

type DialogKind = 'appointment' | 'feedback' | null

/**
 * Thanh nút truy cập nhanh cố định bên phải: gọi hotline, đăng ký khám (popup form),
 * chat Zalo, góp ý (popup form), lên đầu trang. Form lưu vào DB (model Submission),
 * admin xem tại /admin/submissions.
 */
export function QuickActionsBar({ phone, zaloUrl }: { phone?: string; zaloUrl?: string }) {
  const [showTop, setShowTop] = useState(false)
  const [dialog, setDialog] = useState<DialogKind>(null)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const telHref = phone ? `tel:${phone.replace(/[^0-9+]/g, '')}` : ''

  const buttonClass = (accent?: boolean) =>
    `relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105 ${
      accent ? 'bg-accent' : 'bg-primary'
    }`
  const labelClass =
    'pointer-events-none mr-2 max-w-0 overflow-hidden whitespace-nowrap rounded-full bg-black/75 px-0 py-1.5 text-xs font-medium text-white opacity-0 transition-all duration-300 group-hover:max-w-xs group-hover:px-3 group-hover:opacity-100'

  return (
    <>
      <div className="fixed right-3 bottom-20 z-50 flex flex-col items-end gap-3 print:hidden">
        {phone && (
          <a href={telHref} aria-label={`Hotline ${phone}`} className="group flex items-center justify-end">
            <span className={labelClass}>Hotline {phone}</span>
            <span className={buttonClass(true)}>
              <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />
              <Phone size={22} className="relative" />
            </span>
          </a>
        )}

        <button type="button" onClick={() => setDialog('appointment')} className="group flex items-center justify-end" aria-label="Đăng ký khám">
          <span className={labelClass}>Đăng ký khám</span>
          <span className={buttonClass()}>
            <CalendarPlus size={22} />
          </span>
        </button>

        {zaloUrl && (
          <a href={zaloUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat Zalo" className="group flex items-center justify-end">
            <span className={labelClass}>Chat Zalo</span>
            <span className={buttonClass()}>
              <MessageCircle size={22} />
            </span>
          </a>
        )}

        <button type="button" onClick={() => setDialog('feedback')} className="group flex items-center justify-end" aria-label="Góp ý - Phản ánh">
          <span className={labelClass}>Góp ý - Phản ánh</span>
          <span className={buttonClass()}>
            <MessageSquare size={22} />
          </span>
        </button>

        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Lên đầu trang"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-700 text-white shadow-lg transition-transform hover:scale-105"
          >
            <ArrowUp size={20} />
          </button>
        )}
      </div>

      <AppointmentDialog open={dialog === 'appointment'} onClose={() => setDialog(null)} />
      <FeedbackDialog open={dialog === 'feedback'} onClose={() => setDialog(null)} />
    </>
  )
}

const inputCls = 'text-sm'
const fieldLabel = 'text-xs font-medium text-gray-700 mb-1 block'

function AppointmentDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: '', phone: '', childName: '', service: '' })
  const [saving, setSaving] = useState(false)
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await createAppointment(form)
    setSaving(false)
    if (res?.error) {
      toast.error(res.error)
      return
    }
    toast.success('Đã gửi đăng ký. Bệnh viện sẽ liên hệ với quý khách sớm nhất!')
    setForm({ name: '', phone: '', childName: '', service: '' })
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Đăng ký khám</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label className={fieldLabel}>Họ và tên người đăng ký *</Label>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} className={inputCls} required />
          </div>
          <div>
            <Label className={fieldLabel}>Số điện thoại *</Label>
            <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inputCls} required />
          </div>
          <div>
            <Label className={fieldLabel}>Tên bé</Label>
            <Input value={form.childName} onChange={(e) => set('childName', e.target.value)} className={inputCls} />
          </div>
          <div>
            <Label className={fieldLabel}>Dịch vụ quan tâm</Label>
            <Input value={form.service} onChange={(e) => set('service', e.target.value)} className={inputCls} placeholder="VD: Khám chất lượng cao, Tiêm chủng..." />
          </div>
          <Button type="submit" disabled={saving} className="w-full">
            {saving && <Loader2 size={16} className="mr-2 animate-spin" />}
            Gửi đăng ký
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function FeedbackDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: '', phone: '', unit: '', message: '' })
  const [saving, setSaving] = useState(false)
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await createFeedback(form)
    setSaving(false)
    if (res?.error) {
      toast.error(res.error)
      return
    }
    toast.success('Cảm ơn quý khách đã gửi ý kiến đóng góp!')
    setForm({ name: '', phone: '', unit: '', message: '' })
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Góp ý - Phản ánh</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label className={fieldLabel}>Họ và tên *</Label>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} className={inputCls} required />
          </div>
          <div>
            <Label className={fieldLabel}>Số điện thoại *</Label>
            <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inputCls} required />
          </div>
          <div>
            <Label className={fieldLabel}>Đơn vị / Khoa liên quan</Label>
            <Input value={form.unit} onChange={(e) => set('unit', e.target.value)} className={inputCls} />
          </div>
          <div>
            <Label className={fieldLabel}>Nội dung góp ý *</Label>
            <textarea
              value={form.message}
              onChange={(e) => set('message', e.target.value)}
              rows={4}
              required
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <Button type="submit" disabled={saving} className="w-full">
            {saving && <Loader2 size={16} className="mr-2 animate-spin" />}
            Gửi góp ý
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
