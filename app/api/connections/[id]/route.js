// app/api/connections/[id]/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// DELETE /api/connections/:id
export async function DELETE(request, { params }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  // Verify ownership before deleting
  const connection = await prisma.connection.findUnique({ where: { id } })
  if (!connection || connection.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await prisma.connection.delete({ where: { id } })

  // If we deleted the default, promote the most recent remaining connection
  if (connection.isDefault) {
    const next = await prisma.connection.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    })
    if (next) {
      await prisma.connection.update({
        where: { id: next.id },
        data: { isDefault: true },
      })
    }
  }

  return NextResponse.json({ ok: true })
}

// PATCH /api/connections/:id — set as default (clears all others first)
export async function PATCH(request, { params }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json()

  const connection = await prisma.connection.findUnique({ where: { id } })
  if (!connection || connection.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if (body.isDefault === true) {
    // Use a transaction to atomically clear + set
    await prisma.$transaction([
      prisma.connection.updateMany({
        where: { userId: session.user.id },
        data: { isDefault: false },
      }),
      prisma.connection.update({
        where: { id },
        data: { isDefault: true },
      }),
    ])
  }

  const updated = await prisma.connection.findUnique({
    where: { id },
    select: {
      id: true, name: true, host: true, port: true, database: true,
      username: true, ssl: true, isDefault: true, schemaData: true,
      createdAt: true, updatedAt: true,
    },
  })

  return NextResponse.json(updated)
}