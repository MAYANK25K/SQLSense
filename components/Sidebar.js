// components/Sidebar.js
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'
import {
  Sparkles, Database, History, Bookmark,
  LogOut, MessageSquare, Circle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/query', icon: MessageSquare, label: 'Query' },
  { href: '/connections', icon: Database, label: 'Connections' },
  { href: '/history', icon: History, label: 'History' },
  { href: '/saved', icon: Bookmark, label: 'Saved' },
]

export default function Sidebar({ user }) {
  const pathname = usePathname()
  const [defaultConn, setDefaultConn] = useState(null)

  useEffect(() => {
    fetch('/api/connections')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDefaultConn(data.find((c) => c.isDefault) || data[0] || null)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <aside className="fixed left-0 top-0 h-full w-[240px] bg-white border-r border-gray-100 flex flex-col z-40">

      {/* Logo */}
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-gray-100">
        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-gray-900">SQLSense</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href))

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-violet-50 text-violet-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon
                  className={cn(
                    'w-4 h-4 flex-shrink-0',
                    isActive ? 'text-violet-600' : 'text-gray-400'
                  )}
                />
                {item.label}
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-600" />
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Active connection chip */}
      {defaultConn && (
        <div className="px-3 pb-2">
          <Link
            href="/connections"
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <Circle className="w-2 h-2 text-green-500 fill-green-500 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-700 truncate">
                {defaultConn.name}
              </p>
              <p className="text-[10px] text-gray-400 truncate">
                {defaultConn.database}
              </p>
            </div>
          </Link>
        </div>
      )}

      {/* User profile + Sign out */}
      <div className="p-3 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-2.5 mb-1">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name || 'User'}
              className="w-7 h-7 rounded-full"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center">
              <span className="text-xs font-medium text-violet-600">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">
              {user?.name || 'User'}
            </p>
            <p className="text-xs text-gray-400 truncate">
              {user?.email || ''}
            </p>
          </div>
        </div>

        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-red-500 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  )
}