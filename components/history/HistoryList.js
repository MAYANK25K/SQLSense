// components/history/HistoryList.js
'use client'

import HistoryItem from './HistoryItem'
import { History } from 'lucide-react'

export default function HistoryList({ items, onDelete, onSaved }) {
  if (!items.length) {
    return (
      <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl">
        <History className="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-700">No queries yet</p>
        <p className="text-xs text-gray-400 mt-1">
          Run a query from the Query page and it will appear here
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <HistoryItem
          key={item.id}
          item={item}
          onDelete={onDelete}
          onSaved={onSaved}
        />
      ))}
    </div>
  )
}