import { Link } from 'react-router-dom'
import { Briefcase } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Briefcase className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold text-slate-900">HireFlow</span>
          <span className="text-xs text-slate-400">· Career & Recruitment Portal</span>
        </div>

        <div className="flex items-center gap-6 text-sm text-slate-500">
          <Link to="/jobs" className="transition hover:text-indigo-600">
            Browse Jobs
          </Link>
          <Link to="/register" className="transition hover:text-indigo-600">
            For Recruiters
          </Link>
          <Link to="/login" className="transition hover:text-indigo-600">
            Sign in
          </Link>
        </div>

        <p className="text-xs text-slate-400">© {new Date().getFullYear()} HireFlow</p>
      </div>
    </footer>
  )
}
