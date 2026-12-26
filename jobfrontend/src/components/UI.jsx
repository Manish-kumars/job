import { Loader2 } from 'lucide-react'

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function StatusBadge({ status }) {
  const label = String(status || 'Unknown')
  const normalized = label.toLowerCase()
  const colorMap = {
    hired: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    open: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    shortlisted: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
    reviewing: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    closed: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  }
  const cls = colorMap[normalized] || 'bg-slate-100 text-slate-700 ring-slate-500/20'

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${cls}`}
    >
      {label}
    </span>
  )
}
