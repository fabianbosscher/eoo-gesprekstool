'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { OfferMode, ReportContent, TemplateId } from '@/lib/types'
import { TEMPLATE_LIST, getTemplate } from '@/lib/templates'
import { cleanContent, type ReportDraft } from '@/lib/content'
import { ReportEditor } from '@/components/editor/ReportEditor'
import { inputCls } from '@/components/editor/fields'
import { Logo } from '@/components/Logo'

type Step = 'input' | 'review' | 'done'
const STEPS: { id: Step; label: string }[] = [
  { id: 'input', label: 'Gesprek' },
  { id: 'review', label: 'Controleer' },
  { id: 'done', label: 'Klaar' },
]

export default function NewReportPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [step, setStep] = useState<Step>('input')
  const [processing, setProcessing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [template, setTemplate] = useState<TemplateId>('kennismaking')
  const [transcription, setTranscription] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().slice(0, 10))
  const [reportPassword, setReportPassword] = useState('EOO')
  const [sendEmail, setSendEmail] = useState(true)
  const [offerMode, setOfferMode] = useState<OfferMode>('auto')
  const [extraInstructions, setExtraInstructions] = useState('')
  const [showBooking, setShowBooking] = useState(false)
  const [hasBookingUrl, setHasBookingUrl] = useState<boolean | null>(null)

  const [draft, setDraft] = useState<ReportDraft | null>(null)

  const ownerName = session?.user?.name ?? ''

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/profile')
        .then((r) => r.json())
        .then((d) => setHasBookingUrl(Boolean(d.user?.bookingUrl)))
        .catch(() => setHasBookingUrl(false))
    }
  }, [status])

  function chooseTemplate(id: TemplateId) {
    setTemplate(id)
    setOfferMode(getTemplate(id).defaultOfferMode)
  }

  async function handleProcess() {
    if (!transcription.trim() || !clientName.trim() || !clientEmail.trim()) {
      setError('Vul de naam en het e-mailadres van de klant en de transcriptie in.')
      return
    }
    setError('')
    setProcessing(true)

    try {
      const res = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcription, clientName, clientEmail, offerMode, extraInstructions, template }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? 'Verwerking mislukt')

      setDraft({
        template,
        title: `${getTemplate(template).shortLabel} ${clientName}`,
        clientName,
        clientEmail,
        meetingDate,
        creatorLabel: '',
        content: data.content as ReportContent,
      })
      setStep('review')
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(
        err instanceof Error && err.message !== 'Verwerking mislukt'
          ? err.message
          : 'Er ging iets mis bij het verwerken. Probeer het opnieuw.'
      )
    } finally {
      setProcessing(false)
    }
  }

  async function handleSave() {
    if (!draft) return
    if (!draft.title.trim() || !draft.clientName.trim() || !draft.clientEmail.trim()) {
      setError('Titel, naam klant en e-mail klant zijn verplicht.')
      return
    }
    setSaving(true)
    setError('')

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template: draft.template,
          title: draft.title,
          clientName: draft.clientName,
          clientEmail: draft.clientEmail,
          meetingDate: draft.meetingDate,
          creatorLabel: draft.creatorLabel,
          password: reportPassword,
          content: cleanContent(draft.content),
          sendEmail,
          showBooking,
        }),
      })
      if (!res.ok) throw new Error()
      setStep('done')
      window.scrollTo({ top: 0 })
    } catch {
      setError('Er ging iets mis bij het opslaan. Probeer het opnieuw.')
    } finally {
      setSaving(false)
    }
  }

  if (status !== 'authenticated') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-eoo-marine font-montserrat font-bold">Laden...</div>
      </div>
    )
  }

  const stepIndex = STEPS.findIndex((s) => s.id === step)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-eoo-marine text-white px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <Logo variant="light" height={32} className="text-white text-xl" />
            <p className="text-eoo-green text-xs mt-0.5">Gesprekstool</p>
          </div>
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">
            ← Terug naar dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 pb-28">
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-montserrat ${
                  step === s.id
                    ? 'bg-eoo-blue text-white'
                    : i < stepIndex
                    ? 'bg-eoo-green text-white'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                {i < stepIndex ? '✓' : i + 1}
              </div>
              <span className={`text-sm ${step === s.id ? 'text-eoo-marine font-semibold' : 'text-gray-400'}`}>
                {s.label}
              </span>
              {i < STEPS.length - 1 && <div className="w-8 h-px bg-gray-200 mx-1" />}
            </div>
          ))}
        </div>

        {step === 'input' && (
          <div className="space-y-5">
            <section className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <h2 className="font-montserrat font-bold text-xl text-eoo-marine">Wat voor gesprek was het?</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                {TEMPLATE_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => chooseTemplate(t.id)}
                    className={`text-left rounded-xl border-2 p-4 transition-colors ${
                      template === t.id
                        ? 'border-eoo-blue bg-blue-50/60'
                        : 'border-gray-100 hover:border-eoo-blue/40'
                    }`}
                  >
                    <div className="font-montserrat font-bold text-eoo-marine">{t.label}</div>
                    <div className="text-xs text-gray-500 mt-1 leading-relaxed">{t.description}</div>
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
              <h2 className="font-montserrat font-bold text-xl text-eoo-marine">Gespreksgegevens</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-semibold text-gray-700 mb-1">
                    Naam klant <span className="text-red-400">*</span>
                  </span>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className={inputCls}
                    placeholder="Contactpersoon of bedrijf"
                  />
                </label>
                <label className="block">
                  <span className="block text-sm font-semibold text-gray-700 mb-1">
                    E-mail klant <span className="text-red-400">*</span>
                  </span>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className={inputCls}
                    placeholder="naam@bedrijf.nl"
                  />
                </label>
                <label className="block">
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Datum gesprek</span>
                  <input
                    type="date"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className="block">
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Toegangscode rapport</span>
                  <input
                    type="text"
                    value={reportPassword}
                    onChange={(e) => setReportPassword(e.target.value)}
                    className={inputCls}
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-sm font-semibold text-gray-700 mb-1">
                  Transcriptie <span className="text-red-400">*</span>
                </span>
                <span className="block text-xs text-gray-400 mb-2">
                  Plak de transcriptie uit Teams of een dicteer-app, of typ je aantekeningen.
                </span>
                <textarea
                  value={transcription}
                  onChange={(e) => setTranscription(e.target.value)}
                  rows={12}
                  className={`${inputCls} resize-y font-mono`}
                  placeholder="Plak hier de transcriptie..."
                />
              </label>

              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/50 space-y-4">
                <div>
                  <h3 className="font-montserrat font-bold text-sm text-eoo-marine">Aanwijzingen voor de AI</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Stuur bij wat er in het verslag komt.</p>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-2">Offerte opnemen?</span>
                  <div className="flex gap-2">
                    {(
                      [
                        { value: 'auto', label: 'Automatisch' },
                        { value: 'yes', label: 'Ja' },
                        { value: 'no', label: 'Nee' },
                      ] as { value: OfferMode; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setOfferMode(opt.value)}
                        className={`flex-1 px-4 py-2 rounded-xl text-sm font-semibold transition-colors border ${
                          offerMode === opt.value
                            ? 'bg-eoo-blue text-white border-eoo-blue'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-eoo-blue/40'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5">
                    {offerMode === 'auto' && 'Alleen als er in het gesprek echt een voorstel is besproken.'}
                    {offerMode === 'yes' &&
                      'Er komt een offertedeel in. Bedragen die niet genoemd zijn, laat de AI leeg; die vul je zelf aan.'}
                    {offerMode === 'no' && 'Het verslag krijgt geen offertedeel.'}
                  </p>
                </div>

                <label className="block">
                  <span className="block text-sm font-semibold text-gray-700 mb-1">
                    Extra instructies <span className="text-gray-400 font-normal">(optioneel)</span>
                  </span>
                  <textarea
                    value={extraInstructions}
                    onChange={(e) => setExtraInstructions(e.target.value)}
                    rows={3}
                    className={`${inputCls} resize-y`}
                    placeholder="Bijv. 'klant is prijsgevoelig' of 'focus op de telefonie'"
                  />
                </label>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={sendEmail}
                    onChange={(e) => setSendEmail(e.target.checked)}
                    className="w-4 h-4 accent-eoo-blue"
                  />
                  <span className="text-sm text-gray-600">Stuur na het opslaan een e-mail met de link naar de klant</span>
                </label>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={showBooking}
                    onChange={(e) => setShowBooking(e.target.checked)}
                    disabled={hasBookingUrl === false}
                    className="w-4 h-4 accent-eoo-blue mt-0.5"
                  />
                  <span className="text-sm text-gray-600">
                    Toon &quot;Vervolgafspraak inplannen&quot; in het verslag
                    {hasBookingUrl === false && (
                      <span className="block text-xs text-red-500 mt-0.5">
                        Stel eerst je Microsoft Bookings-link in via{' '}
                        <Link href="/dashboard/settings" className="underline">
                          Instellingen
                        </Link>
                        .
                      </span>
                    )}
                  </span>
                </label>
              </div>

              {error && <p className="text-red-500 text-sm bg-red-50 px-4 py-3 rounded-lg">{error}</p>}

              <button
                onClick={handleProcess}
                disabled={processing}
                className="w-full bg-eoo-blue text-white font-montserrat font-bold py-3 rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? 'Claude maakt het verslag, dit duurt ongeveer een minuut...' : 'Maak het verslag →'}
              </button>
            </section>
          </div>
        )}

        {step === 'review' && draft && (
          <>
            <div className="mb-5">
              <h2 className="font-montserrat font-bold text-2xl text-eoo-marine">Controleer het verslag</h2>
              <p className="text-sm text-gray-500 mt-1">
                Alles is aan te passen. De klant ziet het pas als je opslaat
                {sendEmail ? ' en de e-mail verstuurd wordt' : ''}.
              </p>
            </div>
            <ReportEditor draft={draft} onChange={setDraft} ownerName={ownerName} />

            <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-gray-200 px-6 py-3 z-30">
              <div className="max-w-4xl mx-auto flex items-center gap-3">
                <button
                  onClick={() => setStep('input')}
                  className="border border-gray-200 text-gray-600 font-montserrat font-bold py-2.5 px-5 rounded-xl hover:bg-gray-50 transition-colors text-sm"
                >
                  ← Terug
                </button>
                {error && <p className="text-red-500 text-sm flex-1">{error}</p>}
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="ml-auto bg-eoo-green text-eoo-marine font-montserrat font-bold py-2.5 px-6 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 text-sm"
                >
                  {saving ? 'Opslaan...' : sendEmail ? 'Opslaan en versturen →' : 'Opslaan →'}
                </button>
              </div>
            </div>
          </>
        )}

        {step === 'done' && draft && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="w-16 h-16 bg-eoo-green/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl text-eoo-green">✓</span>
            </div>
            <h2 className="font-montserrat font-bold text-2xl text-eoo-marine mb-2">Verslag opgeslagen</h2>
            <p className="text-gray-500 mb-8">
              {sendEmail
                ? `De link is verstuurd naar ${draft.clientEmail}.`
                : 'Je kunt de link delen via het dashboard.'}
            </p>
            <div className="flex gap-3 justify-center">
              <Link
                href="/dashboard"
                className="border border-gray-200 text-gray-600 font-montserrat font-bold px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm"
              >
                Naar het dashboard
              </Link>
              <a
                href="/dashboard/new"
                className="bg-eoo-blue text-white font-montserrat font-bold px-6 py-3 rounded-xl hover:bg-blue-600 transition-colors text-sm"
              >
                Nieuw verslag
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
