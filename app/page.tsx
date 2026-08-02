import type { Metadata } from 'next'
import { TopBar } from '@/components/topbar'
import { Header } from '@/components/header'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { QuickActions } from '@/components/quick-actions'
import SectionRenderer from '@/components/landing/section-renderer'
import { Reveal } from '@/components/landing/reveal'
import { getPageBySlug } from '@/actions/page.actions'
import { shareImage } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('trang-chu')
  if (!page) return {}

  const title = page.seoTitle || page.name
  const description = page.seoDesc || page.description || undefined
  const share = await shareImage()

  return {
    title,
    description,
    openGraph: { title, description, type: 'website', ...(share ? { images: [{ url: share }] } : {}) },
  }
}

export default async function Page() {
  const page = await getPageBySlug('trang-chu')

  return (
    <main className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />
      {page ? (
        page.sections.map((section) => (
          <Reveal key={section.id}>
            <SectionRenderer section={section} />
          </Reveal>
        ))
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-24 text-center text-muted-foreground">
          Trang chủ chưa được thiết lập.
        </div>
      )}
      <Footer />
      <QuickActions />
    </main>
  )
}
