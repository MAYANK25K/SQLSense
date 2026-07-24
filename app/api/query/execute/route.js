// app/api/query/execute/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { createPool } from '@/lib/db'
import { stripComments, enforceSafeLimit } from '@/lib/sqlParser'
import { NextResponse } from 'next/server'

export async function POST(request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { sql, question, explanation, connectionId } = await request.json()

  if (!sql?.trim() || !connectionId) {
    return NextResponse.json({ error: 'sql and connectionId are required.' }, { status: 400 })
  }

  // Load full connection record (need password for pool)
  const connection = await prisma.connection.findUnique({ where: { id: connectionId } })
  if (!connection || connection.userId !== session.user.id) {
    return NextResponse.json({ error: 'Connection not found.' }, { status: 404 })
  }

  // Final safety pass before execution
  const cleanSql = enforceSafeLimit(stripComments(sql))

  const pool = createPool(connection)
  const startTime = Date.now()

  let queryRecord

  try {
    const { rows, rowCount } = await pool.query(cleanSql)
    const executionTimeMs = Date.now() - startTime

    // Persist to history
    queryRecord = await prisma.queryHistory.create({
      data: {
        question: question || cleanSql,
        sql: cleanSql,
        explanation: explanation || null,
        results: rows,
        rowCount: rowCount ?? rows.length,
        executionTimeMs,
        status: 'success',
        connectionId,
        userId: session.user.id,
      },
    })

    return NextResponse.json({
      rows,
      rowCount: rowCount ?? rows.length,
      executionTimeMs,
      historyId: queryRecord.id,
      columns: rows.length > 0 ? Object.keys(rows[0]) : [],
    })
  } catch (err) {
    const executionTimeMs = Date.now() - startTime

    // Persist failed query to history too
    await prisma.queryHistory.create({
      data: {
        question: question || cleanSql,
        sql: cleanSql,
        explanation: null,
        status: 'error',
        error: err.message,
        executionTimeMs,
        connectionId,
        userId: session.user.id,
      },
    })

    return NextResponse.json(
      { error: err.message },
      { status: 422 }
    )
  } finally {
    await pool.end()
  }
}