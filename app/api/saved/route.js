// app/api/saved/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// GET /api/saved
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const items = await prisma.savedQuery.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      connection: {
        select: { id: true, name: true, database: true },
      },
    },
  })

  return NextResponse.json(items)
}

// POST /api/saved — save a query from history
export async function POST(request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { name, description, question, sql, connectionId } = await request.json()

  if (!name?.trim() || !sql?.trim() || !connectionId) {
    return NextResponse.json(
      { error: 'name, sql, and connectionId are required.' },
      { status: 400 }
    )
  }

  // Verify the connection belongs to this user
  const connection = await prisma.connection.findUnique({ where: { id: connectionId } })
  if (!connection || connection.userId !== session.user.id) {
    return NextResponse.json({ error: 'Connection not found.' }, { status: 404 })
  }

  const saved = await prisma.savedQuery.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      question: question?.trim() || sql.trim(),
      sql: sql.trim(),
      connectionId,
      userId: session.user.id,
    },
    include: {
      connection: {
        select: { id: true, name: true, database: true },
      },
    },
  })

  return NextResponse.json(saved, { status: 201 })
}