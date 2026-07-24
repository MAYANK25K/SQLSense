// components/query/ResultsTable.js
'use client'

import { cn } from '@/lib/utils'

function formatCellValue(value) {
  if (value === null || value === undefined) {
    return <span className="text-gray-300 italic text-xs">null</span>
  }
  if (typeof value === 'boolean') {
    return (
      <span className={cn('text-xs font-medium', value ? 'text-green-600' : 'text-red-500')}>
        {value.toString()}
      </span>
    )
  }
  if (typeof value === 'object') {
    return (
      <span className="text-xs font-mono text-gray-500 truncate max-w-[200px] block">
        {JSON.stringify(value)}
      </span>
    )
  }
  const str = String(value)
  // Detect ISO dates
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return <span className="text-purple-600 text-xs">{str}</span>
  }
  // Detect numbers
  if (!isNaN(Number(str)) && str.trim() !== '') {
    return <span className="text-blue-600 tabular-nums">{str}</span>
  }
  return <span className="truncate max-w-[240px] block">{str}</span>
}

export default function ResultsTable({ rows, columns, rowCount, executionTimeMs }) {
  if (!rows?.length) {
    return (
      <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
        <p className="text-sm text-gray-500">Query returned 0 rows</p>
        <p className="text-xs text-gray-400 mt-1">in {executionTimeMs}ms</p>
      </div>
    )
  }

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {/* Meta bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-200">
        <span className="text-xs text-gray-500">
          <span className="font-semibold text-gray-700">{rowCount}</span>{' '}
          {rowCount === 1 ? 'row' : 'rows'}
          {rowCount === 100 && (
            <span className="ml-1 text-amber-500">(limited to 100)</span>
          )}
        </span>
        <span className="text-xs text-gray-400">{executionTimeMs}ms</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 bg-gray-50 whitespace-nowrap"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={cn(
                  'border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors',
                  i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                )}
              >
                {columns.map((col) => (
                  <td key={col} className="px-4 py-2.5 text-gray-700 max-w-[300px]">
                    {formatCellValue(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}