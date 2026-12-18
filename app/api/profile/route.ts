import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const PROFILE_SELECT = {
  id: true,
  name: true,
  email: true,
  jobTitle: true,
  phone: true,
  bookingUrl: true,
} as const

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 })

  const userId = (session.user as { id?: string }).id!
  const user = await prisma.user.findUnique({ where: { id: userId }, select: PROFILE_SELECT })

  return NextResponse.json({ user })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 })

  const userId = (session.user as { id?: string }).id!
  const { name, jobTitle, phone, bookingUrl } = await req.json()

  const optional = (value: unknown) => {
    if (typeof value !== 'string') return undefined
    const trimmed = value.trim()
    return trimmed.length ? trimmed : null
  }

  const data: {
    name?: string
    jobTitle?: string | null
    phone?: string | null
    bookingUrl?: string | null
  } = {}
  if (typeof name === 'string' && name.trim()) data.name = name.trim()
  if (optional(jobTitle) !== undefined) data.jobTitle = optional(jobTitle)
  if (optional(phone) !== undefined) data.phone = optional(phone)
  if (optional(bookingUrl) !== undefined) data.bookingUrl = optional(bookingUrl)

  const user = await prisma.user.update({ where: { id: userId }, data, select: PROFILE_SELECT })

  return NextResponse.json({ user })
}
