// app/api/query/execute/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { createPool } from '@/lib/db'
import { stripComments, enforceSafeLimit, assertReadOnlySelect } from '@/lib/sqlParser'
import { NextResponse } from 'next/server'

// Longest time one user query may run before PostgreSQL stops it
const STATEMENT_TIMEOUT = '10s'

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

  // Layer 1: only one SELECT/WITH statement, then cap the rows.
  // A rejected query never reaches the user's database.
  let cleanSql
  try {
    cleanSql = enforceSafeLimit(assertReadOnlySelect(stripComments(sql)))
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }

  const pool = createPool(connection)
  const startTime = Date.now()

  // One client, so BEGIN, the query and COMMIT all run on the same connection
  let client
  let queryRecord

  try {
    client = await pool.connect()

    // Layer 2: PostgreSQL refuses every write inside a READ ONLY transaction,
    // including a DELETE hidden in a WITH query.
    await client.query('BEGIN READ ONLY')
    // Stop runaway queries so the API route never hangs. LOCAL = this transaction only.
    await client.query(`SET LOCAL statement_timeout = '${STATEMENT_TIMEOUT}'`)

    const { rows, rowCount } = await client.query(cleanSql)
    await client.query('COMMIT')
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

    // Close the failed transaction, so the connection is not left in an aborted state
    if (client) await client.query('ROLLBACK').catch(() => {})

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
    // Give the connection back to the pool, then close the pool
    if (client) client.release()
    await pool.end()
  }
}
