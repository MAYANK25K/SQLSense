// app/api/history/[id]/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// DELETE /api/history/:id
export async function DELETE(request, { params }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const item = await prisma.queryHistory.findUnique({ where: { id } })
  if (!item || item.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await prisma.queryHistory.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}