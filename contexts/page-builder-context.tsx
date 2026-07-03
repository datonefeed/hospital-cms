'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { toast } from 'sonner'
import type { SectionType } from '@/types'
import { SECTION_LABELS } from '@/lib/section-types'
import { getPageWithSections, updatePage, updatePageSections } from '@/actions/page.actions'

export type { SectionType }

export interface Section {
  id: string
  type: SectionType
  title: string
  data: Record<string, any>
}

interface PageBuilderContextType {
  pageId: string
  pageName: string
  pageSlug: string
  setPageName: (name: string) => void
  sections: Section[]
  addSection: (section: Section) => void
  updateSection: (id: string, data: Partial<Section>) => void
  deleteSection: (id: string) => void
  reorderSections: (sections: Section[]) => void
  selectedSectionId: string | null
  setSelectedSectionId: (id: string | null) => void
  loading: boolean
  saving: boolean
  save: () => Promise<void>
}

const PageBuilderContext = createContext<PageBuilderContextType | undefined>(undefined)

export function PageBuilderProvider({ pageId, children }: { pageId: string; children: React.ReactNode }) {
  const [pageName, setPageName] = useState('Trang mới')
  const [pageSlug, setPageSlug] = useState('')
  const [sections, setSections] = useState<Section[]>([])
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadPage = useCallback(async () => {
    try {
      const page = await getPageWithSections(pageId)
      if (!page) return
      setPageName(page.name)
      setPageSlug(page.slug)
      setSections(
        page.sections.map((s) => ({
          id: s.id,
          type: s.type as SectionType,
          title: SECTION_LABELS[s.type as SectionType] ?? s.type,
          data: (s.config as Record<string, any>) ?? {},
        })),
      )
    } catch {
      toast.error('Không thể tải nội dung trang. Vui lòng tải lại trang trình duyệt.')
    }
  }, [pageId])

  useEffect(() => {
    setLoading(true)
    loadPage().finally(() => setLoading(false))
  }, [loadPage])

  const addSection = (section: Section) => {
    setSections((prev) => [...prev, section])
    setSelectedSectionId(section.id)
  }

  const updateSection = (id: string, data: Partial<Section>) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)))
  }

  const deleteSection = (id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id))
    if (selectedSectionId === id) setSelectedSectionId(null)
  }

  const reorderSections = (newSections: Section[]) => {
    setSections(newSections)
  }

  // Sau khi lưu, id tạm của section mới thêm (kiểu `${type}-${Date.now()}`) được server
  // thay bằng cuid thật — phải load lại để đồng bộ, nếu không lần lưu kế tiếp sẽ không
  // nhận ra section đó đã tồn tại và tạo trùng thay vì update.
  const save = useCallback(async () => {
    setSaving(true)
    try {
      await updatePage(pageId, { name: pageName })
      await updatePageSections(
        pageId,
        sections.map((s, index) => ({ id: s.id, type: s.type, order: index, visible: true, config: s.data })),
      )
      await loadPage()
      toast.success('Đã lưu trang')
    } catch {
      toast.error('Không thể lưu trang. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }, [pageId, pageName, sections, loadPage])

  return (
    <PageBuilderContext.Provider
      value={{
        pageId,
        pageName,
        pageSlug,
        setPageName,
        sections,
        addSection,
        updateSection,
        deleteSection,
        reorderSections,
        selectedSectionId,
        setSelectedSectionId,
        loading,
        saving,
        save,
      }}
    >
      {children}
    </PageBuilderContext.Provider>
  )
}

export function usePageBuilder() {
  const context = useContext(PageBuilderContext)
  if (!context) {
    throw new Error('usePageBuilder must be used within PageBuilderProvider')
  }
  return context
}
