// app/api/dashboard/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id

  // Run all queries in parallel
  const [
    totalQueries,
    successQueries,
    totalConnections,
    totalSaved,
    recentQueries,
    topConnections,
  ] = await Promise.all([
    // Total query count
    prisma.queryHistory.count({ where: { userId } }),

    // Successful query count
    prisma.queryHistory.count({ where: { userId, status: 'success' } }),

    // Connection count
    prisma.connection.count({ where: { userId } }),

    // Saved query count
    prisma.savedQuery.count({ where: { userId } }),

    // Last 5 queries for activity feed
    prisma.queryHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        question: true,
        status: true,
        executionTimeMs: true,
        rowCount: true,
        createdAt: true,
        connection: { select: { name: true } },
      },
    }),

    // Queries per connection (for the breakdown)
    prisma.queryHistory.groupBy({
      by: ['connectionId'],
      where: { userId },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    }),
  ])

  // Enrich topConnections with names
  const connectionIds = topConnections.map((c) => c.connectionId)
  const connectionNames = await prisma.connection.findMany({
    where: { id: { in: connectionIds } },
    select: { id: true, name: true, database: true },
  })
  const nameMap = Object.fromEntries(connectionNames.map((c) => [c.id, c]))

  const successRate =
    totalQueries > 0 ? Math.round((successQueries / totalQueries) * 100) : 0

  return NextResponse.json({
    stats: {
      totalQueries,
      successQueries,
      successRate,
      totalConnections,
      totalSaved,
    },
    recentQueries,
    topConnections: topConnections.map((c) => ({
      ...c,
      connection: nameMap[c.connectionId] || null,
    })),
  })
}