// app/(dashboard)/connections/page.js
'use client'

import { useState, useEffect } from 'react'
import { Plus, Database, Loader2, AlertTriangle } from 'lucide-react'
import ConnectionCard from '@/components/connections/ConnectionCard'
import ConnectionModal from '@/components/connections/ConnectionModal'

export default function ConnectionsPage() {
  const [connections, setConnections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchConnections()
  }, [])

  async function fetchConnections() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/connections')
      if (!res.ok) throw new Error('Failed to load connections')
      const data = await res.json()
      setConnections(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleSuccess(newConn) {
    setConnections((prev) => [newConn, ...prev])
    setShowModal(false)
  }

  function handleDelete(id) {
    setConnections((prev) => prev.filter((c) => c.id !== id))
  }

  async function handleSetDefault(id) {
    const res = await fetch(`/api/connections/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDefault: true }),
    })
    const updated = await res.json()
    setConnections((prev) =>
      prev.map((c) =>
        c.id === id ? updated : { ...c, isDefault: false }
      )
    )
  }

  function handleRefreshSchema(id, schemaData) {
    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, schemaData } : c))
    )
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Connections</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your PostgreSQL databases. Schema is cached automatically on connect.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Connection
        </button>
      </div>

      {/* States */}
      {loading && (
        <div className="flex items-center gap-3 text-gray-500 py-16 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading connections…</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-700">Failed to load connections</p>
            <p className="text-xs text-red-600 mt-0.5">{error}</p>
            <button
              onClick={fetchConnections}
              className="text-xs text-red-600 underline mt-1"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {!loading && !error && connections.length === 0 && (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl">
          <Database className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-700">No connections yet</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">
            Add your first PostgreSQL database to get started
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Connection
          </button>
        </div>
      )}

      {!loading && !error && connections.length > 0 && (
        <div className="space-y-3">
          {connections.map((conn) => (
            <ConnectionCard
              key={conn.id}
              connection={conn}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
              onRefreshSchema={handleRefreshSchema}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <ConnectionModal
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  )
}