'use client'

import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface RepeatableListInputProps {
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: string
  addLabel?: string
}

export function RepeatableListInput({ items, onChange, placeholder, addLabel = 'Thêm dòng' }: RepeatableListInputProps) {
  const updateItem = (index: number, value: string) => {
    onChange(items.map((item, i) => (i === index ? value : item)))
  }

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index))
  }

  const addItem = () => {
    onChange([...items, ''])
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <Input
            value={item}
            onChange={(e) => updateItem(index, e.target.value)}
            placeholder={placeholder}
            className="flex-1"
          />
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-9 w-9 shrink-0 p-0 text-red-600 hover:text-red-700"
            onClick={() => removeItem(index)}
            title="Xóa dòng"
          >
            <X size={16} />
          </Button>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={addItem}>
        <Plus size={14} className="mr-1.5" />
        {addLabel}
      </Button>
    </div>
  )
}
