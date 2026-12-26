import { useEffect, useState } from 'react'
import { Briefcase, FileText, ShieldCheck, Users } from 'lucide-react'
import { adminAPI } from '../api/services'
import { useToast } from '../context/ToastContext'
import { EmptyState, LoadingSpinner } from '../components/UI'
import { normalizeRole } from '../utils/format'

export default function AdminDashboardPage() {
  const toast = useToast()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const loadAdminData = async () => {
    setLoading(true)
    setError('')
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
      ])
      setStats(statsRes)
      setUsers(usersRes.users || [])
    } catch (err) {
      setError(err.message || 'Could not load admin dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdminData()
  }, [])

  const handleRoleChange = async (userId, nextRole) => {
    setBusyId(userId)
    try {
      const data = await adminAPI.updateUserRole(userId, nextRole)
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? data.user || { ...u, role: nextRole } : u))
      )
      toast.success(`Role updated to ${nextRole}`)
    } catch (err) {
      toast.error(err.message || 'Could not update role')
    } finally {
      setBusyId(null)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <LoadingSpinner label="Loading admin dashboard..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <EmptyState
          icon={ShieldCheck}
          title="Could not load admin data"
          description={error}
          action={
            <button onClick={loadAdminData} className="btn-primary">
              Try again
            </button>
          }
        />
      </div>
    )
  }

  const statCards = [
    { label: 'Total Users', value: stats?.users ?? 0, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Seekers', value: stats?.seekers ?? 0, icon: Users, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Recruiters', value: stats?.recruiters ?? 0, icon: ShieldCheck, color: 'text-amber-600 bg-amber-50' },
    { label: 'Jobs Posted', value: stats?.jobs ?? 0, icon: Briefcase, color: 'text-sky-600 bg-sky-50' },
    { label: 'Applications', value: stats?.applications ?? 0, icon: FileText, color: 'text-rose-600 bg-rose-50' },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Panel</h1>
        <p className="mt-1 text-sm text-slate-500">
          Platform overview and user role management.
        </p>
      </div>

      {/* Stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <div className={`rounded-lg p-2 ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">{card.value}</p>
            </div>
          )
        })}
      </div>

      {/* Users table */}
      <div className="card mt-8 overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">All Users ({users.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Verified</th>
                <th className="px-6 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3.5 font-semibold text-slate-900">{u.name}</td>
                  <td className="px-6 py-3.5 text-slate-600">{u.email}</td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.isVerified
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <select
                      value={normalizeRole(u.role)}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      disabled={busyId === u._id}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                    >
                      <option value="seeker">Seeker</option>
                      <option value="recruiter">Recruiter</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
