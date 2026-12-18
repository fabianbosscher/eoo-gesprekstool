'use client'

import { useEffect, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatDateNL } from '@/lib/dates'
import { getTemplate } from '@/lib/templates'
import { Logo } from '@/components/Logo'

const TEMPLATE_BADGE: Record<string, string> = {
  kennismaking: 'bg-eoo-blue/10 text-eoo-blue',
  sitesurvey: 'bg-eoo-orange/15 text-eoo-orange',
  evaluatie: 'bg-eoo-violet/25 text-eoo-marine',
}

interface Report {
  id: string
  slug: string
  template: string
  title: string
  clientName: string
  clientEmail: string
  meetingDate: string
  createdAt: string
  expiresAt: string
  sentAt: string | null
  userId: string
  user: { name: string; email: string }
  editorIds: string[]
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/reports')
        .then((r) => r.json())
        .then((d) => {
          setReports(d.reports ?? [])
          setLoading(false)
        })
    }
  }, [status])

  async function handleDelete(id: string) {
    if (!confirm('Weet je zeker dat je dit rapport wilt verwijderen?')) return
    await fetch(`/api/reports/${id}`, { method: 'DELETE' })
    setReports((prev) => prev.filter((r) => r.id !== id))
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-eoo-marine font-montserrat font-bold">Laden...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-eoo-marine text-white px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <Logo variant="light" height={32} className="text-white text-xl" />
            <p className="text-eoo-green text-xs mt-0.5">Gesprekstool</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-300">{session?.user?.name}</span>
            <Link
              href="/dashboard/contacts"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Namen &amp; woorden
            </Link>
            <Link
              href="/dashboard/settings"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Instellingen
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Uitloggen
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-montserrat font-bold text-2xl text-eoo-marine">
              Gespreksverslagen
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {reports.length} rapport{reports.length !== 1 ? 'en' : ''}
            </p>
          </div>
          <Link
            href="/dashboard/new"
            className="bg-eoo-blue text-white font-montserrat font-bold px-5 py-2.5 rounded-xl hover:bg-blue-600 transition-colors text-sm"
          >
            + Nieuw rapport
          </Link>
        </div>

        {/* Reports list */}
        {reports.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="text-4xl mb-4">📋</div>
            <h3 className="font-montserrat font-bold text-lg text-eoo-marine mb-2">
              Nog geen rapporten
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Maak je eerste gespreksverslag aan na een klantgesprek.
            </p>
            <Link
              href="/dashboard/new"
              className="bg-eoo-blue text-white font-montserrat font-bold px-6 py-3 rounded-xl hover:bg-blue-600 transition-colors text-sm"
            >
              Eerste rapport aanmaken
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => {
              const expired = new Date() > new Date(report.expiresAt)
              const sessionUser = session?.user as { id?: string; role?: string } | undefined
              const isOwner = sessionUser?.id === report.userId
              const isAdmin = sessionUser?.role === 'admin'
              const isEditor = sessionUser?.id
                ? (report.editorIds ?? []).includes(sessionUser.id)
                : false
              const canEdit = isOwner || isAdmin || isEditor
              const canDelete = isOwner || isAdmin
              const isShared = (report.editorIds ?? []).length > 0
              return (
                <div
                  key={report.id}
                  className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between hover:border-eoo-blue/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-montserrat font-bold text-eoo-marine truncate">
                        {report.title}
                      </h3>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full shrink-0 font-semibold ${
                          TEMPLATE_BADGE[getTemplate(report.template).id]
                        }`}
                      >
                        {getTemplate(report.template).shortLabel}
                      </span>
                      {expired ? (
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full shrink-0">
                          Verlopen
                        </span>
                      ) : report.sentAt ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full shrink-0">
                          Verstuurd
                        </span>
                      ) : (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full shrink-0">
                          Concept
                        </span>
                      )}
                      {isShared && (
                        <span
                          className="text-xs bg-blue-50 text-eoo-blue px-2 py-0.5 rounded-full shrink-0"
                          title="Dit rapport is gedeeld met één of meer collega's"
                        >
                          Gedeeld
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {report.clientName} · {report.clientEmail}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Gesprek: {formatDateNL(report.meetingDate)} · Verloopt:{' '}
                      {formatDateNL(report.expiresAt)} · Aangemaakt door:{' '}
                      {report.user?.name ?? 'Onbekend'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    <a
                      href={`/view/${report.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-eoo-blue hover:underline px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      Bekijken
                    </a>
                    <a
                      href={`/api/reports/${report.id}/pdf`}
                      className="text-sm text-eoo-marine hover:text-eoo-blue px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      PDF
                    </a>
                    {canEdit && (
                      <Link
                        href={`/dashboard/reports/${report.id}/edit`}
                        className="text-sm text-gray-600 hover:text-eoo-marine px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Bewerken
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`${appUrl}/view/${report.slug}`)
                        alert('Link gekopieerd!')
                      }}
                      className="text-sm text-gray-500 hover:text-eoo-marine px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Link kopiëren
                    </button>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(report.id)}
                        className="text-sm text-red-400 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        Verwijderen
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
