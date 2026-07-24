// components/query/ResultsChart.js
'use client'

import { useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { BarChart2, TrendingUp, PieChart as PieIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const COLORS = ['#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

const CHART_TYPES = [
  { id: 'bar', label: 'Bar', Icon: BarChart2 },
  { id: 'line', label: 'Line', Icon: TrendingUp },
  { id: 'pie', label: 'Pie', Icon: PieIcon },
]

export default function ResultsChart({ rows, columns }) {
  const [chartType, setChartType] = useState('bar')

  // Detect which columns are numeric vs categorical
  const numericCols = columns.filter((col) => {
    const sample = rows.slice(0, 5).map((r) => r[col])
    return sample.every((v) => v !== null && !isNaN(Number(v)))
  })
  const labelCols = columns.filter((col) => !numericCols.includes(col))

  const labelKey = labelCols[0] || columns[0]
  const valueKey = numericCols[0] || columns[1] || columns[0]

  const chartData = rows.map((row) => ({
    ...row,
    [labelKey]: String(row[labelKey] ?? ''),
    [valueKey]: Number(row[valueKey]) || 0,
  }))

  const commonProps = {
    data: chartData,
    margin: { top: 5, right: 20, left: 0, bottom: 5 },
  }

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide mr-2">
          Chart
        </span>
        {CHART_TYPES.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setChartType(id)}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors',
              chartType === id
                ? 'bg-violet-100 text-violet-700'
                : 'text-gray-500 hover:bg-gray-100'
            )}
          >
            <Icon className="w-3 h-3" />
            {label}
          </button>
        ))}
      </div>

      <div className="p-4">
        <ResponsiveContainer width="100%" height={280}>
          {chartType === 'bar' ? (
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey={labelKey} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} />
              <Bar dataKey={valueKey} fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey={labelKey} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} />
              <Line
                type="monotone"
                dataKey={valueKey}
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ r: 3, fill: '#8b5cf6' }}
              />
            </LineChart>
          ) : (
            <PieChart>
              <Pie
                data={chartData}
                dataKey={valueKey}
                nameKey={labelKey}
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, percent }) =>
                  `${String(name).slice(0, 12)} ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {chartData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}