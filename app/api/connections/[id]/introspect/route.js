// app/api/connections/[id]/introspect/route.js
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { introspectSchema } from '@/lib/db'
import { NextResponse } from 'next/server'

// POST /api/connections/:id/introspect — re-run schema introspection and update cache
export async function POST(request, { params }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const connection = await prisma.connection.findUnique({ where: { id } })
  if (!connection || connection.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  try {
    const schemaData = await introspectSchema(connection)

    await prisma.connection.update({
      where: { id },
      data: { schemaData },
    })

    return NextResponse.json({ ok: true, schemaData })
  } catch (err) {
    return NextResponse.json(
      { error: `Introspection failed: ${err.message}` },
      { status: 422 }
    )
  }
}