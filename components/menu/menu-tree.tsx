'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Edit2, GripVertical, Trash2 } from 'lucide-react'
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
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

type DropMode = 'before' | 'after' | 'inside'

interface FlatMenuItem extends MenuItem {
  depth: number
}

/** Dàn cây menu (parentId) thành danh sách phẳng theo thứ tự hiển thị: mỗi mục gốc rồi tới các con của nó. */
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

/** Gán lại order chạy từ 0 trong từng nhóm cùng parentId, theo đúng thứ tự xuất hiện trong mảng phẳng. */
function rebuildOrder(flat: FlatMenuItem[]): MenuItem[] {
  const counters = new Map<string | null, number>()
  return flat.map(({ depth, ...item }) => {
    const order = counters.get(item.parentId) ?? 0
    counters.set(item.parentId, order + 1)
    return { ...item, order }
  })
}

/** Trả về [startIndex, endIndex] của khối liên tiếp gồm mục và các con trực tiếp của nó trong mảng phẳng. */
function getBlockRange(flat: FlatMenuItem[], id: string) {
  const startIndex = flat.findIndex((item) => item.id === id)
  if (startIndex === -1) return { startIndex: -1, endIndex: -1 }
  let endIndex = startIndex
  while (endIndex + 1 < flat.length && flat[endIndex + 1].parentId === id) {
    endIndex++
  }
  return { startIndex, endIndex }
}

/** Mục đang kéo có được phép trở thành con của overItem không (giữ ràng buộc tối đa 2 cấp). */
function canNest(items: MenuItem[], activeId: string, overItem: FlatMenuItem) {
  return overItem.depth === 0 && !itemHasChildren(items, activeId)
}

/**
 * Áp dụng thao tác thả: trả về danh sách phẳng mới + parentId mới cho mục đang kéo.
 * - inside: mục kéo thành con của overItem (parentId = overItem.id), đặt ngay dưới overItem.
 * - before/after: mục kéo thành anh em của overItem (cùng parentId), đặt trước/sau overItem.
 * Cả khối (mục kéo + con của nó) luôn di chuyển cùng nhau.
 */
function applyDrop(
  flat: FlatMenuItem[],
  items: MenuItem[],
  activeId: string,
  overId: string,
  mode: DropMode,
): { reordered: FlatMenuItem[]; parentId: string | null } | null {
  const overItem = flat.find((item) => item.id === overId)
  if (!overItem || overId === activeId) return null

  const { startIndex, endIndex } = getBlockRange(flat, activeId)
  if (startIndex === -1) return null

  const block = flat.slice(startIndex, endIndex + 1)
  const rest = [...flat.slice(0, startIndex), ...flat.slice(endIndex + 1)]
  const overIndex = rest.findIndex((item) => item.id === overId)
  if (overIndex === -1) return null // overId nằm trong chính khối đang kéo

  let parentId: string | null
  let insertIndex: number
  if (mode === 'inside' && canNest(items, activeId, overItem)) {
    parentId = overItem.id
    insertIndex = overIndex + 1
  } else {
    parentId = overItem.parentId
    insertIndex = mode === 'before' ? overIndex : overIndex + 1
  }

  const reordered = [...rest.slice(0, insertIndex), ...block, ...rest.slice(insertIndex)]
  return { reordered, parentId }
}

/** Toạ độ Y con trỏ từ sự kiện kích hoạt kéo (PointerEvent kế thừa MouseEvent nên bắt được clientY). */
function getClientY(event: Event | undefined): number | null {
  if (!event) return null
  if (event instanceof MouseEvent) return event.clientY
  if (typeof TouchEvent !== 'undefined' && event instanceof TouchEvent) return event.touches[0]?.clientY ?? null
  return null
}

interface MenuRowContentProps {
  item: FlatMenuItem
  isSelected: boolean
  dragHandleProps?: Record<string, unknown>
  onSelect?: (id: string) => void
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
}

/** Nội dung một dòng menu, dùng chung cho dòng trong danh sách và cho lớp phủ khi kéo (DragOverlay). */
function MenuRowContent({ item, isSelected, dragHandleProps, onSelect, onEdit, onDelete }: MenuRowContentProps) {
  return (
    <div
      className={`flex items-center gap-2 px-4 py-3 ${onSelect ? 'cursor-pointer' : ''} ${
        isSelected ? 'bg-blue-50 border-l-4 border-blue-500' : ''
      } ${!item.visible ? 'opacity-50' : ''}`}
      onClick={onSelect ? () => onSelect(item.id) : undefined}
      style={{ paddingLeft: `${item.depth * INDENT_WIDTH + 16}px` }}
    >
      <button
        {...dragHandleProps}
        onClick={(e) => e.stopPropagation()}
        className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
        aria-label="Kéo để sắp xếp"
      >
        <GripVertical size={16} />
      </button>

      {item.depth > 0 && <span className="text-gray-400">→</span>}

      <span className="flex-1 font-medium text-gray-900">{item.label}</span>

      {onEdit && onDelete && (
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
      )}
    </div>
  )
}

interface SortableMenuRowProps {
  item: FlatMenuItem
  isSelected: boolean
  dropIndicator: DropMode | null
  onSelect: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

function SortableMenuRow({ item, isSelected, dropIndicator, onSelect, onEdit, onDelete }: SortableMenuRowProps) {
  // Dùng useSortable để kích hoạt kéo + nhận diện over, NHƯNG cố tình KHÔNG áp transform/transition:
  // các dòng khác đứng yên khi kéo (bản thật đi theo con trỏ trong DragOverlay), tránh cảnh dòng nhảy loạn.
  const { attributes, listeners, setNodeRef, isDragging } = useSortable({ id: item.id })

  return (
    <div
      ref={setNodeRef}
      className={`relative border-b transition-colors ${isDragging ? 'opacity-40' : 'hover:bg-gray-50'} ${
        dropIndicator === 'inside' ? 'ring-2 ring-inset ring-blue-500 bg-blue-50/40' : ''
      }`}
    >
      {dropIndicator === 'before' && <div className="absolute -top-px left-0 right-0 h-0.5 bg-blue-500" />}
      {dropIndicator === 'after' && <div className="absolute -bottom-px left-0 right-0 h-0.5 bg-blue-500" />}
      <MenuRowContent
        item={item}
        isSelected={isSelected}
        dragHandleProps={{ ...attributes, ...listeners }}
        onSelect={onSelect}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  )
}

interface MenuTreeProps {
  items: MenuItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  onReorder: (items: MenuItem[]) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function MenuTree({ items, selectedId, onSelect, onReorder, onEdit, onDelete }: MenuTreeProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<{ overId: string; mode: DropMode } | null>(null)
  const pointerStartYRef = useRef<number | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const flat = useMemo(() => flattenTree(items), [items])
  const activeItem = activeId ? flat.find((item) => item.id === activeId) ?? null : null

  // Dữ liệu server đổi (sau router.refresh()) → huỷ trạng thái kéo còn sót để không bị kẹt hình ảnh.
  useEffect(() => {
    setActiveId(null)
    setDropTarget(null)
    pointerStartYRef.current = null
  }, [items])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id))
    setDropTarget(null)
    pointerStartYRef.current = getClientY(event.activatorEvent)
  }

  const handleDragMove = (event: DragMoveEvent) => {
    const { active, over } = event
    if (!over || over.id === active.id) {
      setDropTarget(null)
      return
    }
    const overItem = flat.find((item) => item.id === over.id)
    if (!overItem) {
      setDropTarget(null)
      return
    }
    // Toạ độ Y thật của con trỏ = điểm bắt đầu kéo + độ lệch tích luỹ. Vì các dòng khác đứng yên
    // (không transform) nên over.rect ổn định và tỉ lệ này khớp đúng với vị trí con trỏ trên màn hình.
    const startY = pointerStartYRef.current
    const pointerY = startY !== null ? startY + event.delta.y : null
    const nestable = canNest(items, String(active.id), overItem)

    let mode: DropMode = 'after'
    if (pointerY !== null) {
      const ratio = (pointerY - over.rect.top) / over.rect.height
      if (nestable) {
        // Vùng giữa rộng (30%–70%) để dễ thả tạo menu con.
        mode = ratio < 0.3 ? 'before' : ratio > 0.7 ? 'after' : 'inside'
      } else {
        mode = ratio < 0.5 ? 'before' : 'after'
      }
    }
    setDropTarget({ overId: String(over.id), mode })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    const target = dropTarget
    setActiveId(null)
    setDropTarget(null)
    pointerStartYRef.current = null
    if (!over || active.id === over.id || !target) return

    const result = applyDrop(flat, items, String(active.id), target.overId, target.mode)
    if (!result) return

    const updated = result.reordered.map((item) =>
      item.id === active.id ? { ...item, parentId: result.parentId } : item,
    )
    onReorder(rebuildOrder(updated))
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
        onDragCancel={() => {
          setActiveId(null)
          setDropTarget(null)
          pointerStartYRef.current = null
        }}
      >
        {items.length === 0 ? (
          <div className="min-h-75 p-8 flex items-center justify-center text-center text-gray-500">
            <p>Chưa có mục menu nào. Hãy thêm mục mới.</p>
          </div>
        ) : (
          <SortableContext items={flat.map((item) => item.id)} strategy={verticalListSortingStrategy}>
            <div className="min-h-75">
              {flat.map((item) => (
                <SortableMenuRow
                  key={item.id}
                  item={item}
                  isSelected={selectedId === item.id}
                  dropIndicator={dropTarget && dropTarget.overId === item.id && item.id !== activeId ? dropTarget.mode : null}
                  onSelect={onSelect}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </SortableContext>
        )}

        {typeof document !== 'undefined' &&
          createPortal(
            <DragOverlay>
              {activeItem ? (
                <div className="border rounded-md bg-white shadow-lg ring-2 ring-blue-400">
                  <MenuRowContent item={{ ...activeItem, depth: 0 }} isSelected={false} />
                </div>
              ) : null}
            </DragOverlay>,
            document.body,
          )}
      </DndContext>
    </div>
  )
}
