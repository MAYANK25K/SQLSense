// app/(dashboard)/query/page.js
'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { BarChart2, Bookmark, Check } from 'lucide-react'
import ConnectionSelector from '@/components/query/ConnectionSelector'
import QuestionInput from '@/components/query/QuestionInput'
import SqlEditor from '@/components/query/SqlEditor'
import ResultsTable from '@/components/query/ResultsTable'
import ResultsChart from '@/components/query/ResultsChart'
import QueryStatus from '@/components/query/QueryStatus'
import SaveQueryModal from '@/components/shared/SaveQueryModal'
import { cn } from '@/lib/utils'

function QueryPageInner() {
  // Connections
  const [connections, setConnections] = useState([])
  const [selectedConnectionId, setSelectedConnectionId] = useState('')

  // Question → SQL flow
  const [question, setQuestion] = useState('')
  const [sql, setSql] = useState('')
  const [explanation, setExplanation] = useState('')

  // Execution results
  const [rows, setRows] = useState(null)
  const [columns, setColumns] = useState([])
  const [rowCount, setRowCount] = useState(0)
  const [executionTimeMs, setExecutionTimeMs] = useState(0)

  // UI state
  const [status, setStatus] = useState('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const [activeResultTab, setActiveResultTab] = useState('table')

  // Save modal
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [savedId, setSavedId] = useState(null) // track if current result is already saved

  // Load connections on mount, auto-select default
  useEffect(() => {
    fetch('/api/connections')
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) return
        setConnections(data)
        const def = data.find((c) => c.isDefault) || data[0]
        if (def) setSelectedConnectionId(def.id)
      })
  }, [])

  // Read URL params injected by Saved Queries "Run" button
  const searchParams = useSearchParams()

  useEffect(() => {
    const sqlParam = searchParams.get('sql')
    const questionParam = searchParams.get('question')
    const connParam = searchParams.get('connectionId')

    if (sqlParam) setSql(decodeURIComponent(sqlParam))
    if (questionParam) setQuestion(decodeURIComponent(questionParam))
    if (connParam) setSelectedConnectionId(connParam)
  }, [searchParams])

  // Reset savedId whenever SQL changes (user edited or regenerated)
  useEffect(() => {
    setSavedId(null)
  }, [sql])

  async function handleGenerate() {
    if (!question.trim() || !selectedConnectionId) return

    setStatus('generating')
    setStatusMessage('Asking Gemini to generate SQL…')
    setSql('')
    setExplanation('')
    setRows(null)
    setSavedId(null)

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, connectionId: selectedConnectionId }),
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setStatusMessage(data.error || 'Generation failed.')
        return
      }

      if (data.unsupported) {
        setStatus('unsupported')
        setStatusMessage(
          data.reason || 'This question cannot be answered with the available schema.'
        )
        return
      }

      setSql(data.sql)
      setExplanation(data.explanation || '')
      setStatus('idle')
    } catch {
      setStatus('error')
      setStatusMessage('Network error. Please try again.')
    }
  }

  async function handleExecute() {
    if (!sql.trim() || !selectedConnectionId) return

    setStatus('executing')
    setStatusMessage('Running query against your database…')
    setRows(null)
    setSavedId(null)

    try {
      const res = await fetch('/api/query/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sql,
          question,
          explanation,
          connectionId: selectedConnectionId,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setStatusMessage(`Query error: ${data.error}`)
        return
      }

      setRows(data.rows)
      setColumns(data.columns)
      setRowCount(data.rowCount)
      setExecutionTimeMs(data.executionTimeMs)
      setActiveResultTab('table')
      setStatus('success')
      setStatusMessage(
        `${data.rowCount} ${data.rowCount === 1 ? 'row' : 'rows'} · ${data.executionTimeMs}ms`
      )
    } catch {
      setStatus('error')
      setStatusMessage('Network error during execution.')
    }
  }

  const hasResults = rows !== null
  const canChart = hasResults && rows.length > 0 && columns.length >= 2
  const canSave = status === 'success' && sql && selectedConnectionId

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top bar */}
      <div className="flex-shrink-0 border-b border-gray-100 bg-white px-6 py-3">
        <div className="max-w-4xl mx-auto">
          <ConnectionSelector
            connections={connections}
            selectedId={selectedConnectionId}
            onChange={setSelectedConnectionId}
          />
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-6 space-y-5">

          {/* Question input */}
          <QuestionInput
            value={question}
            onChange={setQuestion}
            onSubmit={handleGenerate}
            loading={status === 'generating'}
            disabled={!selectedConnectionId}
          />

          {/* Status pill */}
          <QueryStatus status={status} message={statusMessage} />

          {/* SQL Editor */}
          {sql && (
            <SqlEditor
              sql={sql}
              onChange={setSql}
              explanation={explanation}
              onExecute={handleExecute}
              executing={status === 'executing'}
              disabled={status === 'generating'}
            />
          )}

          {/* Results */}
          {hasResults && (
            <div className="space-y-3">
              {/* Results toolbar */}
              <div className="flex items-center justify-between">
                {/* Tab switcher */}
                <div className="flex items-center gap-1">
                  {['table', ...(canChart ? ['chart'] : [])].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveResultTab(tab)}
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors capitalize',
                        activeResultTab === tab
                          ? 'bg-violet-100 text-violet-700'
                          : 'text-gray-500 hover:bg-gray-100'
                      )}
                    >
                      {tab === 'chart' && <BarChart2 className="w-3 h-3" />}
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Save button */}
                {canSave && (
                  <button
                    onClick={() => !savedId && setShowSaveModal(true)}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                      savedId
                        ? 'text-green-600 bg-green-50 cursor-default'
                        : 'text-gray-600 hover:bg-violet-50 hover:text-violet-700 border border-gray-200'
                    )}
                  >
                    {savedId ? (
                      <>
                        <Check className="w-3 h-3" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3 h-3" />
                        Save Query
                      </>
                    )}
                  </button>
                )}
              </div>

              {activeResultTab === 'table' && (
                <ResultsTable
                  rows={rows}
                  columns={columns}
                  rowCount={rowCount}
                  executionTimeMs={executionTimeMs}
                />
              )}

              {activeResultTab === 'chart' && canChart && (
                <ResultsChart rows={rows} columns={columns} />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Save modal */}
      {showSaveModal && (
        <SaveQueryModal
          query={{ question, sql, connectionId: selectedConnectionId }}
          onClose={() => setShowSaveModal(false)}
          onSuccess={(saved) => {
            setSavedId(saved.id)
            setShowSaveModal(false)
          }}
        />
      )}
    </div>
  )
}

export default function QueryPage() {
  return (
    <Suspense>
      <QueryPageInner />
    </Suspense>
  )
}