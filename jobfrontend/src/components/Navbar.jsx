import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Briefcase,
  Bookmark,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getDashboardPath, getProfilePhotoUrl } from '../utils/format'

export default function Navbar() {
  const { user, role, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    setOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`

  const photo = getProfilePhotoUrl(user)

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Hire<span className="text-indigo-600">Flow</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/jobs" className={navLinkClass}>
            Find Jobs
          </NavLink>

          {isAuthenticated && role === 'seeker' && (
            <>
              <NavLink to="/seeker/applications" className={navLinkClass}>
                <FileText className="h-4 w-4" />
                Applications
              </NavLink>
              <NavLink to="/seeker/saved" className={navLinkClass}>
                <Bookmark className="h-4 w-4" />
                Saved
              </NavLink>
            </>
          )}

          {isAuthenticated && role === 'recruiter' && (
            <>
              <NavLink to="/recruiter" end className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" />
                Recruiter Hub
              </NavLink>
              <NavLink to="/recruiter/post-job" className={navLinkClass}>
                Post a Job
              </NavLink>
            </>
          )}

          {isAuthenticated && role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn-secondary px-4 py-2">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2">
                Get started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                {photo ? (
                  <img
                    src={photo}
                    alt={user.name}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                    {(user?.name || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="max-w-[120px] truncate">{user?.name}</span>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold capitalize text-slate-600">
                  {role}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/jobs" className={navLinkClass} onClick={() => setOpen(false)}>
              Find Jobs
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to={getDashboardPath(role)}
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </NavLink>
            )}
            {isAuthenticated && role === 'seeker' && (
              <NavLink
                to="/seeker/saved"
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                <Bookmark className="h-4 w-4" />
                Saved Jobs
              </NavLink>
            )}
            {isAuthenticated && role === 'recruiter' && (
              <NavLink
                to="/recruiter/post-job"
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                Post a Job
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to="/profile" className={navLinkClass} onClick={() => setOpen(false)}>
                <User className="h-4 w-4" />
                Profile
              </NavLink>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="btn-secondary w-full" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="btn-primary w-full"
                  onClick={() => setOpen(false)}
                >
                  Get started
                </Link>
              </>
            ) : (
              <button onClick={handleLogout} className="btn-danger w-full">
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
