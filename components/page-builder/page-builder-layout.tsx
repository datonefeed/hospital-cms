'use client'

import { PageBuilderProvider } from '@/contexts/page-builder-context'
import { BuilderTopbar } from './builder-topbar'
import { SectionLibrary } from './section-library'
import { PageCanvas } from './page-canvas'
import { PropertyEditor } from './property-editor'
import { useRouter } from 'next/navigation'

interface PageBuilderLayoutProps {
  pageId: string
}

export function PageBuilderLayout({ pageId }: PageBuilderLayoutProps) {
  const router = useRouter()

  const handleBack = () => {
    router.push('/admin/pages')
  }

  return (
    <PageBuilderProvider pageId={pageId}>
      <div className="h-screen flex flex-col bg-gray-50">
        <BuilderTopbar onBack={handleBack} />

        {/* Main content */}
        <div className="flex-1 flex pt-16 overflow-hidden">
          <SectionLibrary />
          <PageCanvas />
          <PropertyEditor />
        </div>
      </div>
    </PageBuilderProvider>
  )
}
