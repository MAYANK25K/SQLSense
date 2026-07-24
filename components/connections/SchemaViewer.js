// components/connections/SchemaViewer.js
'use client'

import { useState } from 'react'
import { ChevronRight, ChevronDown, Key, Hash } from 'lucide-react'
import { cn } from '@/lib/utils'

function typeColor(type) {
  const t = type?.toLowerCase() ?? ''
  if (t.includes('int') || t.includes('numeric') || t.includes('float') || t.includes('double') || t.includes('decimal'))
    return 'text-blue-600 bg-blue-50'
  if (t.includes('char') || t.includes('text') || t.includes('uuid'))
    return 'text-emerald-600 bg-emerald-50'
  if (t.includes('bool'))
    return 'text-amber-600 bg-amber-50'
  if (t.includes('timestamp') || t.includes('date') || t.includes('time'))
    return 'text-purple-600 bg-purple-50'
  if (t.includes('json'))
    return 'text-orange-600 bg-orange-50'
  return 'text-gray-600 bg-gray-100'
}

function TableRow({ table }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        )}
        <span className="text-xs font-semibold text-gray-800 font-mono">
          {table.schema !== 'public' && (
            <span className="text-gray-400">{table.schema}.</span>
          )}
          {table.name}
        </span>
        <span className="ml-auto text-xs text-gray-400">
          {table.columns.length} cols
        </span>
      </button>

      {open && (
        <div className="divide-y divide-gray-50">
          {table.columns.map((col) => (
            <div
              key={col.name}
              className="flex items-center gap-2 px-3 py-1.5 text-xs"
            >
              {col.primaryKey ? (
                <Key className="w-3 h-3 text-amber-500 flex-shrink-0" />
              ) : (
                <Hash className="w-3 h-3 text-gray-300 flex-shrink-0" />
              )}
              <span className="font-mono text-gray-700 flex-1">{col.name}</span>
              <span
                className={cn(
                  'px-1.5 py-0.5 rounded text-[10px] font-medium',
                  typeColor(col.type)
                )}
              >
                {col.type}
              </span>
              {col.nullable && (
                <span className="text-[10px] text-gray-400">nullable</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function SchemaViewer({ schemaData }) {
  const { tables, introspectedAt } = schemaData

  if (!tables?.length) {
    return (
      <p className="text-xs text-gray-400 py-2">No tables found in this database.</p>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-gray-600">
          {tables.length} {tables.length === 1 ? 'table' : 'tables'}
        </p>
        {introspectedAt && (
          <p className="text-xs text-gray-400">
            Last synced {new Date(introspectedAt).toLocaleDateString()}
          </p>
        )}
      </div>
      <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
        {tables.map((table) => (
          <TableRow key={`${table.schema}.${table.name}`} table={table} />
        ))}
      </div>
    </div>
  )
}