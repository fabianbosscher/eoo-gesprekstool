import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { processTranscription } from '@/lib/claude'
import { applyCorrections } from '@/lib/content'
import { getTemplate } from '@/lib/templates'
import type { OfferMode } from '@/lib/types'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 })

  const userId = (session.user as { id?: string }).id!
  const { transcription, clientName, clientEmail, offerMode, extraInstructions, template } =
    await req.json()

  if (typeof transcription !== 'string' || !transcription.trim()) {
    return NextResponse.json({ error: 'Transcriptie is verplicht' }, { status: 400 })
  }

  const templateDef = getTemplate(template)
  const validOfferModes: OfferMode[] = ['auto', 'yes', 'no']
  const safeOfferMode: OfferMode = validOfferModes.includes(offerMode)
    ? offerMode
    : templateDef.defaultOfferMode

  const [owner, corrections, allContacts, agentsWithTitle] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, jobTitle: true, email: true, phone: true },
    }),
    prisma.wordCorrection.findMany({ select: { wrong: true, correct: true } }),
    prisma.knownContact.findMany({ select: { name: true, role: true, company: true, notes: true } }),
    prisma.user.findMany({
      where: { jobTitle: { not: null } },
      select: { name: true, jobTitle: true },
    }),
  ])

  // Woorden die de spraakherkenning vaker verkeerd verstond, eerst rechtzetten.
  const corrected = applyCorrections(transcription, corrections)
  const transcriptLower = corrected.toLowerCase()

  const knownContacts = [
    ...agentsWithTitle.map((u) => ({
      name: u.name,
      role: u.jobTitle ?? '',
      company: 'Easy Office Online',
      notes: null,
    })),
    ...allContacts,
  ].filter((c) => transcriptLower.includes(c.name.toLowerCase()))

  try {
    const content = await processTranscription(corrected, clientName || 'Onbekend', clientEmail || '', {
      template: templateDef.id,
      offerMode: safeOfferMode,
      extraInstructions: typeof extraInstructions === 'string' ? extraInstructions : '',
      knownContacts,
      owner,
    })
    return NextResponse.json({ content, correctionsApplied: corrected !== transcription })
  } catch (err) {
    console.error('Verwerking mislukt', err)
    const message = err instanceof Error ? err.message : 'Verwerking mislukt'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
