export function formatSalary(min, max) {
  const fmt = (n) => {
    const num = Number(n)
    if (!Number.isFinite(num) || num <= 0) return null
    if (num >= 100000) return `$${(num / 1000).toFixed(0)}k`
    if (num >= 1000) return `$${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`
    return `$${num.toLocaleString()}`
  }

  const minStr = fmt(min)
  const maxStr = fmt(max)
  if (minStr && maxStr) return `${minStr} - ${maxStr}`
  if (minStr) return `From ${minStr}`
  if (maxStr) return `Up to ${maxStr}`
  return 'Not disclosed'
}

export function timeAgo(dateString) {
  if (!dateString) return 'Recently'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return 'Recently'
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function getCompanyName(entity) {
  return entity?.companyName || entity?.companyname || entity?.recruiter?.companyName || entity?.recuriter?.companyname || 'Company'
}

export function getCompanyWebsite(entity) {
  return entity?.companyWebsite || entity?.companywebsite || entity?.recruiter?.companyWebsite || entity?.recuriter?.companywebsite || ''
}

export function getProfilePhotoUrl(user) {
  return user?.profilePhoto?.url || user?.profilephoto?.url || ''
}

export function getResumeUrl(userOrApp) {
  return userOrApp?.resumeUrl || userOrApp?.resumeurl || userOrApp?.resume?.url || ''
}

export function getUserHeadline(user) {
  return user?.headline || user?.heading || ''
}

export function getStatusBadgeClass(status) {
  const normalized = String(status || '').toLowerCase()
  switch (normalized) {
    case 'hired':
    case 'open':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
    case 'shortlisted':
      return 'bg-indigo-50 text-indigo-700 ring-indigo-600/20'
    case 'reviewing':
      return 'bg-amber-50 text-amber-700 ring-amber-600/20'
    case 'rejected':
    case 'closed':
      return 'bg-rose-50 text-rose-700 ring-rose-600/20'
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-500/20'
  }
}

export function normalizeRole(role) {
  const r = String(role || '').toLowerCase()
  if (r === 'recuriter' || r === 'recruiter') return 'recruiter'
  if (r === 'admin') return 'admin'
  return 'seeker'
}

export function getDashboardPath(role) {
  const normalized = normalizeRole(role)
  if (normalized === 'recruiter') return '/recruiter'
  if (normalized === 'admin') return '/admin'
  return '/seeker/applications'
}

export function parseListInput(value) {
  if (Array.isArray(value)) return value.filter(Boolean)
  return String(value || '')
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}
