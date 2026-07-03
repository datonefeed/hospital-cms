'use client'

import { usePageBuilder, type Section } from '@/contexts/page-builder-context'
import { CanvasSection } from './canvas-section'
import { Button } from '@/components/ui/button'
import { Plus, Trash2 } from 'lucide-react'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'

export function PageCanvas() {
  const { sections, setSelectedSectionId, selectedSectionId, addSection, reorderSections } = usePageBuilder()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = sections.findIndex((s) => s.id === active.id)
    const newIndex = sections.findIndex((s) => s.id === over.id)
    reorderSections(arrayMove(sections, oldIndex, newIndex))
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const data = e.dataTransfer.getData('sectionTemplate')
    if (data) {
      const template = JSON.parse(data)
      const id = `${template.type}-${Date.now()}`
      addSection({
        id,
        type: template.type,
        title: template.label,
        data: {},
      })
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="flex-1 bg-gray-50 overflow-y-auto flex flex-col"
    >
      {/* Canvas Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">Chế độ xem</p>
          <p className="font-semibold text-gray-900">
            {sections.length === 0 ? 'Chưa có thành phần' : `${sections.length} thành phần`}
          </p>
        </div>
      </div>

      {/* Canvas Content */}
      <div className="flex-1 flex flex-col">
        {sections.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-gray-300 mb-4">
                <Plus size={48} className="mx-auto" />
              </div>
              <p className="text-gray-500 font-medium mb-2">Không có thành phần nào</p>
              <p className="text-sm text-gray-400 mb-4">
                Kéo thành phần từ panel bên trái hoặc chọn "+ Thêm"
              </p>
            </div>
          </div>
        ) : (
          <DndContext id="page-canvas-dnd" sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <div className="p-6 space-y-4">
                {sections.map((section) => (
                  <CanvasSection
                    key={section.id}
                    section={section}
                    isSelected={selectedSectionId === section.id}
                    onSelect={() => setSelectedSectionId(section.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  )
}
