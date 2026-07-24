// app/api/query/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { enforceSafeLimit } from '@/lib/sqlParser'
import { NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

function buildSystemPrompt(schemaData) {
  const tableDescriptions = schemaData.tables
    .map((table) => {
      const cols = table.columns
        .map((c) => {
          const flags = []
          if (c.primaryKey) flags.push('PK')
          if (!c.nullable) flags.push('NOT NULL')
          if (c.description) flags.push(`note: ${c.description}`)
          return `    - ${c.name} (${c.type})${flags.length ? ' [' + flags.join(', ') + ']' : ''}`
        })
        .join('\n')
      return `  Table: ${table.schema !== 'public' ? table.schema + '.' : ''}${table.name}\n${cols}`
    })
    .join('\n\n')

  return `You are an expert PostgreSQL query generator for SQLSense, an AI-powered SQL tool.

DATABASE SCHEMA:
${tableDescriptions}

RULES:
1. Return ONLY valid PostgreSQL SQL. No markdown, no backticks, no explanation in the SQL itself.
2. After the SQL, on a new line write "EXPLANATION:" followed by a single concise sentence explaining what the query does.
3. Always use table aliases for clarity (e.g. SELECT u.name FROM users u).
4. Prefer JOINs over subqueries when possible.
5. Never use SELECT * — always name the columns you need.
6. If the question is ambiguous, make a reasonable assumption and note it in the explanation.
7. If the question cannot be answered with the available schema, return: UNSUPPORTED followed by a brief reason.

RESPONSE FORMAT (strict):
SELECT col1, col2 FROM table_name WHERE condition;
EXPLANATION: This query retrieves...`
}

export async function POST(request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { question, connectionId } = await request.json()

  if (!question?.trim()) {
    return NextResponse.json({ error: 'Question is required.' }, { status: 400 })
  }

  // Load connection with schema cache
  const connection = await prisma.connection.findUnique({
    where: { id: connectionId },
    select: { id: true, userId: true, schemaData: true, name: true },
  })

  if (!connection || connection.userId !== session.user.id) {
    return NextResponse.json({ error: 'Connection not found.' }, { status: 404 })
  }

  if (!connection.schemaData?.tables?.length) {
    return NextResponse.json(
      { error: 'This connection has no cached schema. Open Connections and click "Sync Schema" first.' },
      { status: 422 }
    )
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const systemPrompt = buildSystemPrompt(connection.schemaData)
    const fullPrompt = `${systemPrompt}\n\nUSER QUESTION: ${question.trim()}`

    const result = await model.generateContent(fullPrompt)
    const raw = result.response.text().trim()

    // Check for unsupported question
    if (raw.startsWith('UNSUPPORTED')) {
      const reason = raw.replace('UNSUPPORTED', '').trim()
      return NextResponse.json({ unsupported: true, reason })
    }

    // Split SQL from explanation
    const explanationIndex = raw.indexOf('EXPLANATION:')
    let sql, explanation

    if (explanationIndex !== -1) {
      sql = raw.slice(0, explanationIndex).trim()
      explanation = raw.slice(explanationIndex + 'EXPLANATION:'.length).trim()
    } else {
      sql = raw
      explanation = null
    }

    // Enforce LIMIT 100 safety net
    const safeSql = enforceSafeLimit(sql)

    return NextResponse.json({ sql: safeSql, explanation })
  } catch (err) {
    console.error('Gemini error:', err)
    return NextResponse.json(
      { error: 'AI generation failed. Please try again.' },
      { status: 500 }
    )
  }
}