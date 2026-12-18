'use client'

import { useEffect, useState, use } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { ReportContent, TemplateId } from '@/lib/types'
import { cleanContent, type ReportDraft } from '@/lib/content'
import { ReportEditor } from '@/components/editor/ReportEditor'
import { EditorCard } from '@/components/editor/fields'
import { Logo } from '@/components/Logo'

interface ReportData {
  id: string
  slug: string
  template: TemplateId
  title: string
  clientName: string
  clientEmail: string
  meetingDate: string
  showBooking: boolean
  creatorLabel: string | null
  content: ReportContent
  userId: string
  user: { id: string; name: string; bookingUrl: string | null }
  editorIds: string[]
  editors: { id: string; name: string; email: string }[]
}

interface AgentUser {
  id: string
  name: string
  email: string
  role: string
}

export default function EditReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: session, status } = useSession()
  const router = useRouter()

  const [report, setReport] = useState<ReportData | null>(null)
  const [draft, setDraft] = useState<ReportDraft | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showBooking, setShowBooking] = useState(false)
  const [editorIds, setEditorIds] = useState<string[]>([])
  const [agents, setAgents] = useState<AgentUser[]>([])

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch(`/api/reports/${id}`)
      .then((r) => r.json())
      .then((d) => {
        const r: ReportData | undefined = d.report
        if (r) {
          setReport(r)
          setShowBooking(r.showBooking)
          setEditorIds(r.editorIds ?? [])
          setDraft({
            template: r.template,
            title: r.title,
            clientName: r.clientName,
            clientEmail: r.clientEmail,
            meetingDate: r.meetingDate ? String(r.meetingDate).slice(0, 10) : '',
            creatorLabel: r.creatorLabel ?? '',
            content: r.content,
          })
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id, status])

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch('/api/users')
      .then((r) => r.json())
      .then((d) => setAgents(d.users ?? []))
      .catch(() => setAgents([]))
  }, [status])

  const sessionUser = session?.user as { id?: string; role?: string } | undefined
  const isOwner = !!report && sessionUser?.id === report.userId
  const isAdmin = sessionUser?.role === 'admin'
  const isEditor = !!report && !!sessionUser?.id && report.editorIds.includes(sessionUser.id)
  const canEdit = isOwner || isAdmin || isEditor
  const canManage = isOwner || isAdmin

  async function handleSave() {
    if (!report || !draft) return
    if (!draft.title.trim() || !draft.clientName.trim() || !draft.clientEmail.trim()) {
      setError('Titel, naam klant en e-mail klant zijn verplicht.')
      return
    }
    setSaving(true)
    setSuccess('')
    setError('')

    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          editorIds: canManage ? editorIds : undefined,
          template: draft.template,
          title: draft.title,
          clientName: draft.clientName,
          clientEmail: draft.clientEmail,
          meetingDate: draft.meetingDate,
          creatorLabel: draft.creatorLabel,
          showBooking,
          content: cleanContent(draft.content),
        }),
      })
      if (!res.ok) throw new Error()
      setSuccess('Opgeslagen. De klant ziet de wijzigingen meteen.')
    } catch {
      setError('Er ging iets mis bij het opslaan.')
    } finally {
      setSaving(false)
    }
  }

  if (loading || status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-eoo-marine font-montserrat font-bold">Laden...</div>
      </div>
    )
  }

  if (!report || !draft) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-500">Rapport niet gevonden</div>
      </div>
    )
  }

  if (!canEdit) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center max-w-md">
          <h2 className="font-montserrat font-bold text-eoo-marine mb-2">Geen toegang</h2>
          <p className="text-gray-500 text-sm mb-4">
            Alleen de agent die dit rapport heeft aangemaakt ({report.user?.name}) of een admin kan het bewerken.
          </p>
          <Link href="/dashboard" className="text-eoo-blue text-sm hover:underline">
            ← Terug naar dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-eoo-marine text-white px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <Logo variant="light" height={32} className="text-white text-xl" />
            <p className="text-eoo-green text-xs mt-0.5">Rapport bewerken</p>
          </div>
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">
            ← Terug naar dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 pb-28 space-y-5">
        <ReportEditor draft={draft} onChange={setDraft} ownerName={report.user?.name ?? ''} />

        <EditorCard title="Vervolgafspraak">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={showBooking}
              onChange={(e) => setShowBooking(e.target.checked)}
              className="w-4 h-4 accent-eoo-blue mt-0.5"
            />
            <span className="text-sm text-gray-600">
              Toon &quot;Vervolgafspraak inplannen&quot; in het verslag
              {!report.user?.bookingUrl && (
                <span className="block text-xs text-red-500 mt-0.5">
                  De eigenaar heeft nog geen Bookings-link ingesteld in{' '}
                  <Link href="/dashboard/settings" className="underline">
                    Instellingen
                  </Link>
                  .
                </span>
              )}
            </span>
          </label>
        </EditorCard>

        {canManage ? (
          <EditorCard
            title="Delen met collega's"
            description="Gedeelde collega's kunnen dit rapport ook bewerken. Verwijderen kan alleen de eigenaar of een admin."
          >
            <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
              <span className="font-semibold text-eoo-marine">Eigenaar:</span> {report.user?.name}
            </div>
            <div className="space-y-2">
              {agents
                .filter((a) => a.id !== report.userId)
                .map((agent) => {
                  const checked = editorIds.includes(agent.id)
                  return (
                    <label
                      key={agent.id}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                        checked ? 'border-eoo-blue bg-blue-50/60' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setEditorIds(
                            e.target.checked ? [...editorIds, agent.id] : editorIds.filter((x) => x !== agent.id)
                          )
                        }
                        className="w-4 h-4 accent-eoo-blue"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-eoo-marine">
                          {agent.name}
                          {agent.role === 'admin' && (
                            <span className="ml-2 text-[10px] text-eoo-blue bg-blue-100 px-1.5 py-0.5 rounded uppercase tracking-wide">
                              Admin
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">{agent.email}</div>
                      </div>
                    </label>
                  )
                })}
              {agents.filter((a) => a.id !== report.userId).length === 0 && (
                <p className="text-sm text-gray-400">Er zijn geen andere collega&apos;s om mee te delen.</p>
              )}
            </div>
          </EditorCard>
        ) : (
          report.editors.length > 0 && (
            <EditorCard
              title="Gedeeld rapport"
              description="Dit rapport is met jou gedeeld. Je kunt bewerken, maar niet verwijderen of de deel-lijst wijzigen."
            >
              <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
                <span className="font-semibold text-eoo-marine">Eigenaar:</span> {report.user?.name}
              </div>
            </EditorCard>
          )
        )}
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-gray-200 px-6 py-3 z-30">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <a
            href={`/view/${report.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-gray-200 bg-white text-gray-600 font-montserrat font-bold py-2.5 px-5 rounded-xl hover:bg-gray-50 text-sm"
          >
            Bekijk live
          </a>
          <a
            href={`/api/reports/${report.id}/pdf`}
            className="border border-gray-200 bg-white text-gray-600 font-montserrat font-bold py-2.5 px-5 rounded-xl hover:bg-gray-50 text-sm"
          >
            PDF
          </a>
          {error && <p className="text-red-500 text-sm flex-1">{error}</p>}
          {success && <p className="text-green-700 text-sm flex-1">{success}</p>}
          <button
            onClick={handleSave}
            disabled={saving}
            className="ml-auto bg-eoo-blue text-white font-montserrat font-bold py-2.5 px-6 rounded-xl hover:bg-blue-600 disabled:opacity-50 text-sm"
          >
            {saving ? 'Opslaan...' : 'Wijzigingen opslaan'}
          </button>
        </div>
      </div>
    </div>
  )
}
