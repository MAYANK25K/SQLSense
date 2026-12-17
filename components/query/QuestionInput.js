// components/query/QuestionInput.js
'use client'

import { Sparkles, ArrowRight, Loader2 } from 'lucide-react'

// Written for the demo store in demo/sample_store.sql (customers, products,
// orders, order_items). More examples are in the README.
const SUGGESTIONS = [
  'Show the 10 most recent orders with customer names',
  'What are the top 5 products by revenue?',
  'How many orders were placed each month?',
  'List customers who have never placed an order',
  'What is the average order value by city?',
]

export default function QuestionInput({ value, onChange, onSubmit, loading, disabled }) {
  function handleKey(e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      onSubmit()
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="absolute left-3.5 top-3.5 pointer-events-none">
          <Sparkles className="w-4 h-4 text-violet-400" />
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled || loading}
          placeholder="Ask anything about your database… e.g. &quot;Which products are out of stock?&quot;"
          rows={3}
          className="w-full pl-10 pr-4 pt-3 pb-3 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder:text-gray-400 resize-none disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>

      {/* Suggestions */}
      {!value && (
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onChange(s)}
              disabled={disabled}
              className="px-3 py-1.5 text-xs text-gray-600 bg-gray-50 hover:bg-violet-50 hover:text-violet-700 border border-gray-200 hover:border-violet-200 rounded-full transition-colors disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-400">
          Press{' '}
          <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded text-[10px] font-mono">
            ⌘ Enter
          </kbd>{' '}
          to generate
        </p>
        <button
          onClick={onSubmit}
          disabled={!value.trim() || disabled || loading}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Generating…
            </>
          ) : (
            <>
              Generate SQL
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}