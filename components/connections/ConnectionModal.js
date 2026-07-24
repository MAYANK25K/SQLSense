// components/connections/ConnectionModal.js
'use client'

import { useState } from 'react'
import { X, Loader2, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

const DEFAULT_FORM = {
  name: '',
  host: '',
  port: '5432',
  database: '',
  username: '',
  password: '',
  ssl: true,
}

export default function ConnectionModal({ onClose, onSuccess }) {
  const [form, setForm] = useState(DEFAULT_FORM)
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState('idle') // idle | loading | error
  const [error, setError] = useState('')

  function set(field) {
    return (e) =>
      setForm((f) => ({
        ...f,
        [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
      }))
  }

  async function handleSubmit() {
    setStatus('loading')
    setError('')

    try {
      const res = await fetch('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, port: Number(form.port) || 5432 }),
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setError(data.error || 'Something went wrong.')
        return
      }

      onSuccess(data)
    } catch {
      setStatus('error')
      setError('Network error. Please try again.')
    }
  }

  const inputClass =
    'w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder:text-gray-400'

  const labelClass = 'block text-xs font-medium text-gray-700 mb-1'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 animate-[slideUp_0.2s_ease-out]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">New Connection</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              PostgreSQL — we'll test and cache the schema automatically
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {/* Name */}
          <div>
            <label className={labelClass}>Display Name</label>
            <input
              className={inputClass}
              placeholder="e.g. Production DB"
              value={form.name}
              onChange={set('name')}
            />
          </div>

          {/* Host + Port */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className={labelClass}>Host</label>
              <input
                className={inputClass}
                placeholder="localhost"
                value={form.host}
                onChange={set('host')}
              />
            </div>
            <div>
              <label className={labelClass}>Port</label>
              <input
                className={inputClass}
                placeholder="5432"
                value={form.port}
                onChange={set('port')}
                type="number"
              />
            </div>
          </div>

          {/* Database */}
          <div>
            <label className={labelClass}>Database</label>
            <input
              className={inputClass}
              placeholder="my_database"
              value={form.database}
              onChange={set('database')}
            />
          </div>

          {/* Username + Password */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Username</label>
              <input
                className={inputClass}
                placeholder="postgres"
                value={form.username}
                onChange={set('username')}
              />
            </div>
            <div>
              <label className={labelClass}>Password</label>
              <div className="relative">
                <input
                  className={cn(inputClass, 'pr-9')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* SSL toggle */}
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.ssl}
              onChange={set('ssl')}
              className="w-4 h-4 accent-violet-600 rounded"
            />
            <span className="text-sm text-gray-700">
              Use SSL{' '}
              <span className="text-xs text-gray-400">
                (recommended for hosted databases)
              </span>
            </span>
          </label>

          {/* Error */}
          {status === 'error' && (
            <div className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-100 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={status === 'loading'}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors',
              status === 'loading'
                ? 'bg-violet-400 text-white cursor-not-allowed'
                : 'bg-violet-600 text-white hover:bg-violet-700'
            )}
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Connecting…
              </>
            ) : (
              <>
                <CheckCircle className="w-3.5 h-3.5" />
                Connect & Save
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}