'use client'

import { ArrowUp, ArrowDown } from 'lucide-react'

interface StatCardProps {
  icon: React.ReactNode
  title: string
  value: number | string
  change?: number
  isPositive?: boolean
}

export function StatCard({ icon, title, value, change, isPositive = true }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="text-2xl">{icon}</div>
        {change !== undefined && (
          <div
            className={`flex items-center gap-1 text-sm font-medium ${
              isPositive ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {isPositive ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      {change !== undefined && <p className="text-xs text-gray-500 mt-2">so với hôm qua</p>}
    </div>
  )
}
