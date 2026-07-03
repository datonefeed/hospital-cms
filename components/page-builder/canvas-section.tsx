'use client'

import { Section, usePageBuilder } from '@/contexts/page-builder-context'
import { Button } from '@/components/ui/button'
import { ConfirmDeleteDialog } from '@/components/shared/confirm-delete-dialog'
import { Copy, Trash2, ChevronDown, GripVertical } from 'lucide-react'
import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { SectionPreview } from './section-preview'

interface CanvasSectionProps {
  section: Section
  isSelected: boolean
  onSelect: () => void
}

export function CanvasSection({ section, isSelected, onSelect }: CanvasSectionProps) {
  const { deleteSection, addSection } = usePageBuilder()
  const [isExpanded, setIsExpanded] = useState(true)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id })

  const handleDuplicate = () => {
    const id = `${section.type}-${Date.now()}`
    addSection({
      id,
      type: section.type,
      title: section.title,
      data: { ...section.data },
    })
  }

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={onSelect}
      className={`border-2 rounded-lg overflow-hidden transition-all ${
        isDragging ? 'opacity-50' : ''
      } ${
        isSelected
          ? 'border-primary bg-blue-50 shadow-md'
          : 'border-gray-200 bg-white hover:border-gray-300'
      }`}
    >
      {/* Header */}
      <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-200">
        <div className="flex items-center gap-3 flex-1">
          <button
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
            title="Kéo để sắp xếp"
          >
            <GripVertical size={18} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsExpanded(!isExpanded)
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            <ChevronDown
              size={18}
              className={`transition-transform ${isExpanded ? '' : '-rotate-90'}`}
            />
          </button>
          <div>
            <p className="font-medium text-sm text-gray-900">{section.title}</p>
            <p className="text-xs text-gray-500">{section.type}</p>
          </div>
        </div>

        {/* Actions */}
        {isSelected && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                handleDuplicate()
              }}
              className="h-8 w-8 p-0"
              title="Nhân đôi"
            >
              <Copy size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                setConfirmOpen(true)
              }}
              className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
              title="Xóa"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        )}
      </div>

      {/* Preview — render section thật (WYSIWYG) để dễ hình dung */}
      {isExpanded && (
        <div className="bg-gray-50">
          <SectionPreview section={section} />
        </div>
      )}

      <ConfirmDeleteDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        message={`Bạn có chắc muốn xóa thành phần "${section.title}"?`}
        onConfirm={() => deleteSection(section.id)}
      />
    </div>
  )
}
