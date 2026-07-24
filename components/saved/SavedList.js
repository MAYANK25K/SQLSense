// components/saved/SavedList.js
'use client'

import SavedItem from './SavedItem'
import { Bookmark } from 'lucide-react'

export default function SavedList({ items, onDelete, onUpdate }) {
  if (!items.length) {
    return (
      <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl">
        <Bookmark className="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-700">No saved queries</p>
        <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
          Run a query, then click the{' '}
          <span className="font-medium text-gray-600">bookmark icon</span> in
          History to save it here
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <SavedItem
          key={item.id}
          item={item}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  )
}