// app/(dashboard)/page.js
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sparkles, Database, History, Bookmark,
  CheckCircle, XCircle, TrendingUp, Zap,
  ArrowRight, Loader2, BarChart2
} from 'lucide-react'
import { cn, formatDate, formatMs } from '@/lib/utils'

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            {label}
          </p>
          <p className={cn('text-3xl font-bold mt-1', color || 'text-gray-900')}>
            {value ?? '—'}
          </p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div
          className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center',
            color === 'text-violet-600'
              ? 'bg-violet-50'
              : color === 'text-green-600'
              ? 'bg-green-50'
              : color === 'text-blue-600'
              ? 'bg-blue-50'
              : 'bg-amber-50'
          )}
        >
          <Icon
            className={cn('w-5 h-5', color || 'text-gray-500')}
          />
        </div>
      </div>
    </div>
  )
}

function ActivityItem({ item }) {
  const isSuccess = item.status === 'success'
  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      {isSuccess ? (
        <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
      ) : (
        <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-800 truncate">{item.question}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {item.connection && (
            <span className="text-xs text-gray-400">{item.connection.name}</span>
          )}
          {item.executionTimeMs != null && (
            <span className="text-xs text-gray-400">{formatMs(item.executionTimeMs)}</span>
          )}
          {isSuccess && item.rowCount != null && (
            <span className="text-xs text-gray-400">{item.rowCount} rows</span>
          )}
        </div>
      </div>
      <span className="text-xs text-gray-400 flex-shrink-0">
        {formatDate(item.createdAt)}
      </span>
    </div>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const stats = data?.stats

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Welcome header */}
      <div className="mb-8">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900">SQLSense</h1>
        </div>
        <p className="text-sm text-gray-500 mt-1 ml-9">
          Ask your database anything in plain English.
        </p>
      </div>

      {/* Quick action */}
      <button
        onClick={() => router.push('/query')}
        className="w-full flex items-center gap-3 px-5 py-4 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-colors mb-8 group"
      >
        <Sparkles className="w-5 h-5 flex-shrink-0" />
        <span className="text-sm font-medium flex-1 text-left">
          Ask a question about your data…
        </span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </button>

      {loading ? (
        <div className="flex items-center gap-3 text-gray-400 justify-center py-16">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading stats…</span>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              icon={Zap}
              label="Total Queries"
              value={stats?.totalQueries}
              sub="all time"
              color="text-violet-600"
            />
            <StatCard
              icon={TrendingUp}
              label="Success Rate"
              value={stats?.totalQueries ? `${stats.successRate}%` : '—'}
              sub={`${stats?.successQueries ?? 0} successful`}
              color="text-green-600"
            />
            <StatCard
              icon={Database}
              label="Connections"
              value={stats?.totalConnections}
              sub="databases linked"
              color="text-blue-600"
            />
            <StatCard
              icon={Bookmark}
              label="Saved Queries"
              value={stats?.totalSaved}
              sub="bookmarked"
              color="text-amber-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent activity */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-gray-400" />
                  <h2 className="text-sm font-semibold text-gray-900">
                    Recent Activity
                  </h2>
                </div>
                <button
                  onClick={() => router.push('/history')}
                  className="text-xs text-violet-600 hover:text-violet-700 font-medium"
                >
                  View all
                </button>
              </div>

              {data?.recentQueries?.length ? (
                <div>
                  {data.recentQueries.map((item) => (
                    <ActivityItem key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <History className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">No queries yet</p>
                  <button
                    onClick={() => router.push('/query')}
                    className="text-xs text-violet-600 hover:underline mt-1"
                  >
                    Run your first query →
                  </button>
                </div>
              )}
            </div>

            {/* Top connections */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-gray-400" />
                  <h2 className="text-sm font-semibold text-gray-900">
                    Most Used Databases
                  </h2>
                </div>
                <button
                  onClick={() => router.push('/connections')}
                  className="text-xs text-violet-600 hover:text-violet-700 font-medium"
                >
                  Manage
                </button>
              </div>

              {data?.topConnections?.length ? (
                <div className="space-y-3">
                  {data.topConnections.map((c, i) => {
                    const max = data.topConnections[0]?._count?.id || 1
                    const pct = Math.round((c._count.id / max) * 100)
                    return (
                      <div key={c.connectionId}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-gray-700 truncate">
                            {c.connection?.name || 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                            {c._count.id} {c._count.id === 1 ? 'query' : 'queries'}
                          </span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-violet-500 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Database className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">No connections yet</p>
                  <button
                    onClick={() => router.push('/connections')}
                    className="text-xs text-violet-600 hover:underline mt-1"
                  >
                    Add a database →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Shortcuts */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                href: '/connections',
                icon: Database,
                label: 'Connections',
                sub: 'Manage databases',
              },
              {
                href: '/history',
                icon: History,
                label: 'History',
                sub: 'Past queries',
              },
              {
                href: '/saved',
                icon: Bookmark,
                label: 'Saved',
                sub: 'Bookmarked queries',
              },
            ].map((item) => (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-violet-200 hover:bg-violet-50 transition-colors text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-gray-100 group-hover:bg-violet-100 flex items-center justify-center flex-shrink-0 transition-colors">
                  <item.icon className="w-4 h-4 text-gray-500 group-hover:text-violet-600 transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.sub}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}