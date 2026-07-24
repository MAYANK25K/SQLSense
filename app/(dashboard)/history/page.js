// app/(dashboard)/history/page.js
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Loader2, AlertTriangle, Filter, X } from 'lucide-react'
import HistoryList from '@/components/history/HistoryList'
import { cn } from '@/lib/utils'

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'success', label: 'Success' },
  { value: 'error', label: 'Errors' },
]

export default function HistoryPage() {
  const [items, setItems] = useState([])
  const [connections, setConnections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [statusFilter, setStatusFilter] = useState('')
  const [connectionFilter, setConnectionFilter] = useState('')

  // Pagination
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (statusFilter) params.set('status', statusFilter)
      if (connectionFilter) params.set('connectionId', connectionFilter)

      const res = await fetch(`/api/history?${params}`)
      if (!res.ok) throw new Error('Failed to load history')
      const data = await res.json()

      setItems(data.items)
      setTotal(data.total)
      setTotalPages(data.totalPages)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, connectionFilter])

  // Load connections for filter dropdown
  useEffect(() => {
    fetch('/api/connections')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setConnections(data) })
  }, [])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  // Reset to page 1 when filters change
  function applyFilter(setter) {
    return (val) => {
      setPage(1)
      setter(val)
    }
  }

  function handleDelete(id) {
    setItems((prev) => prev.filter((i) => i.id !== id))
    setTotal((t) => t - 1)
  }

  const hasFilters = statusFilter || connectionFilter

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Query History</h1>
          <p className="text-sm text-gray-500 mt-1">
            {total > 0 ? `${total} queries` : 'All past queries, successes and failures'}
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          {/* Status filter */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => applyFilter(setStatusFilter)(f.value)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
                  statusFilter === f.value
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Connection filter */}
          {connections.length > 0 && (
            <div className="relative">
              <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
              <select
                value={connectionFilter}
                onChange={(e) => applyFilter(setConnectionFilter)(e.target.value)}
                className="pl-7 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-gray-600 appearance-none"
              >
                <option value="">All databases</option>
                {connections.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}

          {hasFilters && (
            <button
              onClick={() => { applyFilter(setStatusFilter)(''); applyFilter(setConnectionFilter)('') }}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Clear filters"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* States */}
      {loading && (
        <div className="flex items-center gap-3 text-gray-500 py-16 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading history…</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          <HistoryList
            items={items}
            onDelete={handleDelete}
            onSaved={() => {}} // no-op; saved queries live in their own page
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-xs text-gray-500">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}