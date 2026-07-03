'use client'

import { useMemo, useState } from 'react'
import { Edit2, GripVertical, Trash2 } from 'lucide-react'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button } from '@/components/ui/button'

export interface MenuItem {
  id: string
  label: string
  type: 'internal' | 'post' | 'external' | 'group'
  target?: string
  openInNewTab?: boolean
  icon?: string
  order: number
  parentId: string | null
  visible: boolean
}

const INDENT_WIDTH = 24
// Tối đa 2 cấp: depth 0 (gốc) và depth 1 (con)
const MAX_DEPTH = 1

interface FlatMenuItem extends MenuItem {
  depth: number
}

function flattenTree(items: MenuItem[]): FlatMenuItem[] {
  const roots = items.filter((item) => item.parentId === null).sort((a, b) => a.order - b.order)
  const flat: FlatMenuItem[] = []
  for (const root of roots) {
    flat.push({ ...root, depth: 0 })
    const children = items.filter((item) => item.parentId === root.id).sort((a, b) => a.order - b.order)
    for (const child of children) {
      flat.push({ ...child, depth: 1 })
    }
  }
  return flat
}

function itemHasChildren(items: MenuItem[], id: string) {
  return items.some((item) => item.parentId === id)
}

function rebuildOrder(flat: FlatMenuItem[]): MenuItem[] {
  const counters = new Map<string | null, number>()
  return flat.map(({ depth, ...item }) => {
    const order = counters.get(item.parentId) ?? 0
    counters.set(item.parentId, order + 1)
    return { ...item, order }
  })
}

/** Dựa trên vị trí thả + độ lệch ngang để suy ra depth/parent mới (mô hình sortable-tree của dnd-kit). */
function getProjection(flat: FlatMenuItem[], activeId: string, overId: string, dragOffsetX: number, rawItems: MenuItem[]) {
  const activeIndex = flat.findIndex((item) => item.id === activeId)
  const overIndex = flat.findIndex((item) => item.id === overId)
  const activeItem = flat[activeIndex]
  const reordered = arrayMove(flat, activeIndex, overIndex)
  const newIndex = reordered.findIndex((item) => item.id === activeId)
  const previousItem = reordered[newIndex - 1]
  const nextItem = reordered[newIndex + 1]

  // Mục đang có con thì không được lồng vào mục khác (sẽ vượt quá 2 cấp)
  const hardMaxDepth = itemHasChildren(rawItems, activeId) ? 0 : MAX_DEPTH
  const dragDepth = Math.round(dragOffsetX / INDENT_WIDTH)
  let depth = activeItem.depth + dragDepth

  const maxDepth = previousItem ? Math.min(previousItem.depth + 1, hardMaxDepth) : 0
  const minDepth = nextItem ? nextItem.depth : 0

  depth = Math.min(depth, maxDepth, hardMaxDepth)
  depth = Math.max(depth, minDepth, 0)

  let parentId: string | null = null
  if (depth !== 0 && previousItem) {
    if (depth === previousItem.depth) {
      parentId = previousItem.parentId
    } else if (depth > previousItem.depth) {
      parentId = previousItem.id
    } else {
      const ancestor = reordered
        .slice(0, newIndex)
        .reverse()
        .find((item) => item.depth === depth)
      parentId = ancestor ? ancestor.parentId : null
    }
  }

  return { depth, parentId }
}

interface MenuTreeProps {
  items: MenuItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  onReorder: (items: MenuItem[]) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

interface SortableMenuRowProps {
  item: FlatMenuItem
  isSelected: boolean
  isDropParent: boolean
  onSelect: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

function SortableMenuRow({ item, isSelected, isDropParent, onSelect, onEdit, onDelete }: SortableMenuRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`border-b ${isDragging ? 'bg-blue-50 opacity-60' : 'hover:bg-gray-50'} ${
        isDropParent ? 'ring-2 ring-inset ring-blue-400' : ''
      } transition-colors`}
    >
      <div
        className={`flex items-center gap-2 px-4 py-3 cursor-pointer ${
          isSelected ? 'bg-blue-50 border-l-4 border-blue-500' : ''
        } ${!item.visible ? 'opacity-50' : ''}`}
        onClick={() => onSelect(item.id)}
        style={{ paddingLeft: `${item.depth * INDENT_WIDTH + 16}px` }}
      >
        <button
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </button>

        {item.depth > 0 && <span className="text-gray-400">→</span>}

        <span className="flex-1 font-medium text-gray-900">{item.label}</span>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0"
            onClick={(e) => {
              e.stopPropagation()
              onEdit(item.id)
            }}
          >
            <Edit2 size={16} />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(item.id)
            }}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
    </div>
  )
}

export function MenuTree({ items, selectedId, onSelect, onReorder, onEdit, onDelete }: MenuTreeProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [dragOffsetX, setDragOffsetX] = useState(0)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const flat = useMemo(() => flattenTree(items), [items])

  const projection = useMemo(() => {
    if (!activeId || !overId) return null
    return getProjection(flat, activeId, overId, dragOffsetX, items)
  }, [flat, activeId, overId, dragOffsetX, items])

  // Chỉ đổi độ thụt lề xem trước của dòng đang kéo — KHÔNG tự sắp lại thứ tự DOM,
  // vì dnd-kit đã tự animate vị trí các dòng khác dựa trên activeId/overId nội bộ.
  // Nếu tự arrayMove ở đây, danh sách render sẽ lệch với danh sách nội bộ dnd-kit
  // (truyền cho SortableContext) và layout bị vỡ giữa chừng khi kéo.
  const rowsToRender = useMemo(() => {
    if (!activeId || !projection) return flat
    return flat.map((item) => (item.id === activeId ? { ...item, depth: projection.depth } : item))
  }, [flat, activeId, projection])

  const resetDragState = () => {
    setActiveId(null)
    setOverId(null)
    setDragOffsetX(0)
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id))
  }

  const handleDragMove = (event: DragMoveEvent) => {
    setOverId(event.over ? String(event.over.id) : null)
    setDragOffsetX(event.delta.x)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    resetDragState()
    if (!over || active.id === over.id) return

    const activeIndex = flat.findIndex((item) => item.id === active.id)
    const overIndex = flat.findIndex((item) => item.id === over.id)
    if (activeIndex === -1 || overIndex === -1) return

    const { depth, parentId } = getProjection(flat, String(active.id), String(over.id), event.delta.x, items)
    const reordered = arrayMove(flat, activeIndex, overIndex).map((item) =>
      item.id === active.id ? { ...item, depth, parentId } : item,
    )

    onReorder(rebuildOrder(reordered))
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <DndContext
        id="menu-tree-dnd"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onDragCancel={resetDragState}
      >
        {items.length === 0 ? (
          <div className="min-h-75 p-8 flex items-center justify-center text-center text-gray-500">
            <p>Chưa có mục menu nào. Hãy thêm mục mới.</p>
          </div>
        ) : (
          <SortableContext items={flat.map((item) => item.id)} strategy={verticalListSortingStrategy}>
            <div className="min-h-75">
              {rowsToRender.map((item) => (
                <SortableMenuRow
                  key={item.id}
                  item={item}
                  isSelected={selectedId === item.id}
                  isDropParent={!!projection && projection.parentId === item.id && item.id !== activeId}
                  onSelect={onSelect}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </SortableContext>
        )}
      </DndContext>
    </div>
  )
}
