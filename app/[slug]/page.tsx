import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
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

interface LandingPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: LandingPageProps): Promise<Metadata> {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  if (!page) notFound()

  const title = page.seoTitle || page.name
  const description = page.seoDesc || page.description || undefined
  const share = await shareImage()

  return {
    title,
    description,
    openGraph: { title, description, ...(share ? { images: [{ url: share }] } : {}) },
  }
}

export default async function LandingPage({ params }: LandingPageProps) {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  if (!page) notFound()

  return (
    <main className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />
      {page.sections.map((section) => (
        <Reveal key={section.id}>
          <SectionRenderer section={section} />
        </Reveal>
      ))}
      <Footer />
      <QuickActions />
    </main>
  )
}
