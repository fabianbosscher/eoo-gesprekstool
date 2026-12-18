import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 })

  const corrections = await prisma.wordCorrection.findMany({ orderBy: { wrong: 'asc' } })
  return NextResponse.json({ corrections })
}

// Onthoudt een correctie; bestaat het verkeerde woord al, dan wordt de correctie bijgewerkt.
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 })

  const { wrong, correct } = await req.json()
  if (typeof wrong !== 'string' || !wrong.trim() || typeof correct !== 'string' || !correct.trim()) {
    return NextResponse.json({ error: 'Vul zowel het verkeerde als het juiste woord in' }, { status: 400 })
  }
  if (wrong.trim().toLowerCase() === correct.trim().toLowerCase()) {
    return NextResponse.json({ error: 'Het juiste woord is gelijk aan het verkeerde' }, { status: 400 })
  }

  const correction = await prisma.wordCorrection.upsert({
    where: { wrong: wrong.trim() },
    update: { correct: correct.trim() },
    create: { wrong: wrong.trim(), correct: correct.trim() },
  })
  return NextResponse.json({ correction }, { status: 201 })
}
