// app/api/saved/[id]/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// DELETE /api/saved/:id
export async function DELETE(request, { params }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const item = await prisma.savedQuery.findUnique({ where: { id } })
  if (!item || item.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await prisma.savedQuery.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

// PATCH /api/saved/:id — rename or update description
export async function PATCH(request, { params }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json()

  const item = await prisma.savedQuery.findUnique({ where: { id } })
  if (!item || item.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const updated = await prisma.savedQuery.update({
    where: { id },
    data: {
      ...(body.name && { name: body.name.trim() }),
      ...(body.description !== undefined && {
        description: body.description?.trim() || null,
      }),
    },
    include: {
      connection: { select: { id: true, name: true, database: true } },
    },
  })

  return NextResponse.json(updated)
}