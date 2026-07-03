'use client'

import { Suspense, useEffect } from 'react'
import { PageBuilderLayout } from '@/components/page-builder/page-builder-layout'
import { useRouter, useSearchParams } from 'next/navigation'

function PageBuilderPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pageId = searchParams.get('id')

  useEffect(() => {
    if (!pageId) {
      router.replace('/admin/pages')
    }
  }, [pageId, router])

  if (!pageId) return null

  return <PageBuilderLayout pageId={pageId} />
}

export default function PageBuilderPage() {
  return (
    <Suspense fallback={null}>
      <PageBuilderPageContent />
    </Suspense>
  )
}
