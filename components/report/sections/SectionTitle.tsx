export function SectionTitle({ nr, title }: { nr: number; title: string }) {
  return (
    <div className="mb-4">
      <div className="text-xs font-bold tracking-widest text-eoo-blue">{String(nr).padStart(2, '0')}</div>
      <h3 className="font-montserrat font-bold text-xl text-eoo-marine">{title}</h3>
    </div>
  )
}
