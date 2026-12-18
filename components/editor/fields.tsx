'use client'

import type { ReactNode } from 'react'

export const inputCls =
  'w-full px-3.5 py-2 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-eoo-blue text-sm'

export function updateAt<T>(list: T[], index: number, value: T): T[] {
  return list.map((item, i) => (i === index ? value : item))
}

export function removeAt<T>(list: T[], index: number): T[] {
  return list.filter((_, i) => i !== index)
}

export function EditorCard({
  title,
  description,
  children,
  accent,
  id,
}: {
  title: string
  description?: ReactNode
  children: ReactNode
  accent?: string
  id?: string
}) {
  return (
    <section
      id={id}
      className={`bg-white rounded-2xl border border-gray-100 p-6 space-y-4 scroll-mt-6 ${
        accent ? `border-l-4 ${accent}` : ''
      }`}
    >
      <div>
        <h2 className="font-montserrat font-bold text-lg text-eoo-marine">{title}</h2>
        {description && <p className="text-xs text-gray-500 mt-1 leading-relaxed">{description}</p>}
      </div>
      {children}
    </section>
  )
}

export function Field({
  label,
  hint,
  children,
  className = '',
}: {
  label: string
  hint?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-semibold text-gray-600 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-gray-400 mt-1">{hint}</span>}
    </label>
  )
}

export function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="shrink-0 w-8 h-8 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors flex items-center justify-center"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  )
}

export function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-eoo-blue text-sm font-semibold hover:underline"
    >
      + {children}
    </button>
  )
}

export function BulletList({
  items,
  onChange,
  placeholder,
  addLabel,
}: {
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: string
  addLabel: string
}) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-eoo-green shrink-0" />
          <input
            type="text"
            value={item}
            placeholder={placeholder}
            onChange={(e) => onChange(updateAt(items, i, e.target.value))}
            className={inputCls}
          />
          <RemoveButton label="Punt verwijderen" onClick={() => onChange(removeAt(items, i))} />
        </div>
      ))}
      <AddButton onClick={() => onChange([...items, ''])}>{addLabel}</AddButton>
    </div>
  )
}
