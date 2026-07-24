// app/api/connections/[id]/test/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { testConnection } from '@/lib/db'
import { NextResponse } from 'next/server'

// POST /api/connections/:id/test — re-test a saved connection
export async function POST(request, { params }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  // Fetch the full record (including password) server-side only
  const connection = await prisma.connection.findUnique({ where: { id } })
  if (!connection || connection.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const result = await testConnection(connection)
  return NextResponse.json(result)
}