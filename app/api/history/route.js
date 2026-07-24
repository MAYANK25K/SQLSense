// app/api/history/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// GET /api/history?connectionId=...&status=...&page=1
export async function GET(request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const connectionId = searchParams.get('connectionId') || undefined
  const status = searchParams.get('status') || undefined
  const page = Math.max(1, Number(searchParams.get('page') || 1))
  const pageSize = 20

  const where = {
    userId: session.user.id,
    ...(connectionId && { connectionId }),
    ...(status && { status }),
  }

  const [items, total] = await Promise.all([
    prisma.queryHistory.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        connection: {
          select: { id: true, name: true, database: true },
        },
      },
    }),
    prisma.queryHistory.count({ where }),
  ])

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  })
}