// components/query/SqlEditor.js
'use client'

import { useState } from 'react'
import { Play, Copy, Check, Loader2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function SqlEditor({ sql, onChange, explanation, onExecute, executing, disabled }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-violet-500" />
          <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
            Generated SQL
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {copied ? (
              <Check className="w-3 h-3 text-green-500" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={onExecute}
            disabled={disabled || executing}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
              disabled || executing
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-violet-600 text-white hover:bg-violet-700'
            )}
          >
            {executing ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                Running…
              </>
            ) : (
              <>
                <Play className="w-3 h-3" />
                Run Query
              </>
            )}
          </button>
        </div>
      </div>

      {/* SQL textarea — editable so user can tweak before running */}
      <textarea
        value={sql}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 text-sm font-mono text-gray-800 bg-white focus:outline-none resize-none leading-relaxed"
        rows={Math.max(4, sql.split('\n').length + 1)}
        spellCheck={false}
      />

      {/* Explanation */}
      {explanation && (
        <div className="flex items-start gap-2 px-4 py-2.5 bg-violet-50 border-t border-violet-100">
          <AlertCircle className="w-3.5 h-3.5 text-violet-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-violet-700">{explanation}</p>
        </div>
      )}
    </div>
  )
}