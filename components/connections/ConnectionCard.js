// components/connections/ConnectionCard.js
'use client'

import { useState } from 'react'
import {
  Database,
  Star,
  Trash2,
  RefreshCw,
  Wifi,
  WifiOff,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Clock,
} from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import SchemaViewer from './SchemaViewer'

export default function ConnectionCard({ connection, onDelete, onSetDefault, onRefreshSchema }) {
  const [expanded, setExpanded] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null) // null | 'ok' | 'fail'
  const [refreshing, setRefreshing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleTest() {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch(`/api/connections/${connection.id}/test`, { method: 'POST' })
      const data = await res.json()
      setTestResult(data.ok ? 'ok' : 'fail')
    } catch {
      setTestResult('fail')
    } finally {
      setTesting(false)
    }
  }

  async function handleRefresh() {
    setRefreshing(true)
    try {
      const res = await fetch(`/api/connections/${connection.id}/introspect`, { method: 'POST' })
      const data = await res.json()
      if (data.ok) onRefreshSchema(connection.id, data.schemaData)
    } finally {
      setRefreshing(false)
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${connection.name}"? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await fetch(`/api/connections/${connection.id}`, { method: 'DELETE' })
      onDelete(connection.id)
    } finally {
      setDeleting(false)
    }
  }

  const tableCount = connection.schemaData?.tables?.length ?? null

  return (
    <div
      className={cn(
        'bg-white rounded-xl border transition-shadow',
        connection.isDefault
          ? 'border-violet-200 shadow-[0_0_0_1px_#8b5cf6_inset]'
          : 'border-gray-200 hover:shadow-sm'
      )}
    >
      {/* Card header */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div
            className={cn(
              'w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0',
              connection.isDefault ? 'bg-violet-100' : 'bg-gray-100'
            )}
          >
            <Database
              className={cn(
                'w-4 h-4',
                connection.isDefault ? 'text-violet-600' : 'text-gray-500'
              )}
            />
          </div>

          {/* Name + host */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-gray-900 truncate">
                {connection.name}
              </h3>
              {connection.isDefault && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-violet-100 text-violet-700 text-xs font-medium rounded-full">
                  <Star className="w-2.5 h-2.5" />
                  Default
                </span>
              )}
              {connection.ssl && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 text-xs font-medium rounded-full">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  SSL
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5 truncate">
              {connection.host}:{connection.port}/{connection.database}
            </p>
            <div className="flex items-center gap-3 mt-1.5">
              {tableCount !== null && (
                <span className="text-xs text-gray-400">
                  {tableCount} {tableCount === 1 ? 'table' : 'tables'} cached
                </span>
              )}
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="w-2.5 h-2.5" />
                {formatDate(connection.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions row */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
          {/* Test */}
          <button
            onClick={handleTest}
            disabled={testing}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            {testing ? (
              <RefreshCw className="w-3 h-3 animate-spin" />
            ) : testResult === 'ok' ? (
              <Wifi className="w-3 h-3 text-green-500" />
            ) : testResult === 'fail' ? (
              <WifiOff className="w-3 h-3 text-red-500" />
            ) : (
              <Wifi className="w-3 h-3" />
            )}
            {testing ? 'Testing…' : testResult === 'ok' ? 'Connected' : testResult === 'fail' ? 'Failed' : 'Test'}
          </button>

          {/* Refresh schema */}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn('w-3 h-3', refreshing && 'animate-spin')} />
            {refreshing ? 'Syncing…' : 'Sync Schema'}
          </button>

          {/* Set default */}
          {!connection.isDefault && (
            <button
              onClick={() => onSetDefault(connection.id)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Star className="w-3 h-3" />
              Set Default
            </button>
          )}

          {/* Delete — pushed to right */}
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="ml-auto flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-3 h-3" />
            {deleting ? 'Deleting…' : 'Delete'}
          </button>

          {/* Expand schema */}
          {tableCount !== null && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              Schema
            </button>
          )}
        </div>
      </div>

      {/* Schema drawer */}
      {expanded && connection.schemaData && (
        <div className="border-t border-gray-100 px-4 py-3">
          <SchemaViewer schemaData={connection.schemaData} />
        </div>
      )}
    </div>
  )
}