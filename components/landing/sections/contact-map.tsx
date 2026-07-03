import { Mail, MapPin, Phone, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { ContactConfig } from '@/types'

export function ContactMap({ config }: { config: ContactConfig }) {
  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4">
        {config.title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{config.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-12" />
          </>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            {config.address && (
              <div className="flex items-start gap-3">
                <MapPin className="text-primary shrink-0 mt-1" size={20} />
                <p className="text-gray-700">{config.address}</p>
              </div>
            )}
            {config.phone && (
              <div className="flex items-center gap-3">
                <Phone className="text-primary shrink-0" size={20} />
                <p className="text-gray-700">{config.phone}</p>
              </div>
            )}
            {config.email && (
              <div className="flex items-center gap-3">
                <Mail className="text-primary shrink-0" size={20} />
                <p className="text-gray-700">{config.email}</p>
              </div>
            )}
            {config.workingHours && (
              <div className="flex items-start gap-3">
                <Clock className="text-primary shrink-0 mt-1" size={20} />
                <p className="text-gray-700">{config.workingHours}</p>
              </div>
            )}

            {config.googleMapsEmbed && (
              <div className="rounded-lg overflow-hidden shadow aspect-video">
                <iframe src={config.googleMapsEmbed} className="w-full h-full border-0" loading="lazy" title="Bản đồ" />
              </div>
            )}
          </div>

          {config.showForm && (
            <form action={config.email ? `mailto:${config.email}` : undefined} method="post" encType="text/plain" className="bg-white rounded-lg shadow p-6 space-y-4">
              <Input name="Họ tên" placeholder="Họ tên" required />
              <Input name="Điện thoại" type="tel" placeholder="Số điện thoại" required />
              <textarea
                name="Nội dung"
                placeholder="Nội dung liên hệ"
                rows={4}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white">
                Gửi liên hệ
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
