import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { OWNER_SELECT, toReportView } from '@/lib/report-view'

// Controleert de toegangscode en geeft het rapport terug
export async function POST(req: NextRequest) {
  const { slug, password } = await req.json()

  if (!slug || !password) {
    return NextResponse.json({ error: 'Ontbrekende gegevens' }, { status: 400 })
  }

  const report = await prisma.report.findUnique({
    where: { slug },
    include: { user: { select: OWNER_SELECT } },
  })

  if (!report) {
    return NextResponse.json({ error: 'Rapport niet gevonden' }, { status: 404 })
  }

  if (new Date() > report.expiresAt) {
    return NextResponse.json({ error: 'Dit rapport is verlopen' }, { status: 410 })
  }

  const passwordMatch = await bcrypt.compare(password, report.passwordHash)
  if (!passwordMatch) {
    return NextResponse.json({ error: 'Onjuist wachtwoord' }, { status: 401 })
  }

  return NextResponse.json(toReportView(report))
}
