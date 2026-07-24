// app/api/connections/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { testConnection, introspectSchema } from '@/lib/db'
import { NextResponse } from 'next/server'

// GET /api/connections — list all connections for the session user
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const connections = await prisma.connection.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    // Never expose raw password to the client
    select: {
      id: true,
      name: true,
      host: true,
      port: true,
      database: true,
      username: true,
      ssl: true,
      isDefault: true,
      schemaData: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  return NextResponse.json(connections)
}

// POST /api/connections — create a new connection (test + introspect immediately)
export async function POST(request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { name, host, port, database, username, password, ssl } = body

  // Basic validation
  if (!name || !host || !database || !username || !password) {
    return NextResponse.json(
      { error: 'name, host, database, username, and password are required.' },
      { status: 400 }
    )
  }

  const connData = {
    host,
    port: Number(port) || 5432,
    database,
    username,
    password,
    ssl: ssl !== false,
  }

  // 1. Test the connection before saving
  const testResult = await testConnection(connData)
  if (!testResult.ok) {
    return NextResponse.json(
      { error: `Connection failed: ${testResult.error}` },
      { status: 422 }
    )
  }

  // 2. Introspect the schema while we have the credentials
  let schemaData = null
  try {
    schemaData = await introspectSchema(connData)
  } catch (err) {
    // Non-fatal — we save the connection anyway without schema cache
    console.warn('Schema introspection failed on create:', err.message)
  }

  // 3. If this is the user's first connection, make it default automatically
  const existingCount = await prisma.connection.count({
    where: { userId: session.user.id },
  })
  const isDefault = existingCount === 0

  const connection = await prisma.connection.create({
    data: {
      name,
      ...connData,
      isDefault,
      schemaData,
      userId: session.user.id,
    },
    select: {
      id: true,
      name: true,
      host: true,
      port: true,
      database: true,
      username: true,
      ssl: true,
      isDefault: true,
      schemaData: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  return NextResponse.json(connection, { status: 201 })
}