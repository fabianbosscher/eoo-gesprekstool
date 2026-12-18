import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { renderReportPDF } from '@/lib/pdf'
import { OWNER_SELECT, pdfFilename, toReportView } from '@/lib/report-view'

export const runtime = 'nodejs'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 })

  const { id } = await params

  const report = await prisma.report.findUnique({
    where: { id },
    include: { user: { select: OWNER_SELECT } },
  })
  if (!report) return NextResponse.json({ error: 'Niet gevonden' }, { status: 404 })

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
