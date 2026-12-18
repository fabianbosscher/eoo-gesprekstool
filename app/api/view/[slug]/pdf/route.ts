import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { renderReportPDF } from '@/lib/pdf'
import { OWNER_SELECT, pdfFilename, toReportView } from '@/lib/report-view'

export const runtime = 'nodejs'

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { password } = await req.json()

  if (!password) {
    return NextResponse.json({ error: 'Wachtwoord vereist' }, { status: 400 })
  }

  const report = await prisma.report.findUnique({
    where: { slug },
    include: { user: { select: OWNER_SELECT } },
  })
  if (!report) return NextResponse.json({ error: 'Rapport niet gevonden' }, { status: 404 })

  if (new Date() > report.expiresAt) {
    return NextResponse.json({ error: 'Rapport verlopen' }, { status: 410 })
  }

  const passwordMatch = await bcrypt.compare(password, report.passwordHash)
  if (!passwordMatch) {
    return NextResponse.json({ error: 'Onjuist wachtwoord' }, { status: 401 })
  }

  const view = toReportView(report)
  const body = new Uint8Array(await renderReportPDF(view))

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${pdfFilename(view)}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
