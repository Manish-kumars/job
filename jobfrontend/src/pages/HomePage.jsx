import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  Building2,
  MapPin,
  Search,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import { jobAPI } from '../api/services'
import JobCard from '../components/JobCard'
import { LoadingSpinner } from '../components/UI'

export default function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [featuredJobs, setFeaturedJobs] = useState([])
  const [totalJobs, setTotalJobs] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    jobAPI
      .getAll({ page: 1 })
      .then((data) => {
        if (!active) return
        setFeaturedJobs((data.jobs || []).slice(0, 6))
        setTotalJobs(data.total || 0)
      })
      .catch(() => {
        if (!active) return
        setFeaturedJobs([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (location.trim()) params.set('location', location.trim())
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`)
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Your next career move starts here
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Find roles that match your{' '}
              <span className="text-indigo-600">skills & ambition</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Browse curated full-time roles and internships from growing teams.
              Apply in seconds, track every stage, and hire top talent effortlessly.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-10 flex max-w-3xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/50 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Job title, skill, or company..."
                className="w-full rounded-xl bg-slate-50 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div className="relative sm:w-56">
              <MapPin className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or remote"
                className="w-full rounded-xl bg-slate-50 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <button type="submit" className="btn-primary px-6 py-3">
              Search Jobs
            </button>
          </form>

          <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="h-4 w-4 text-indigo-500" />
              <strong className="font-semibold text-slate-800">{totalJobs}</strong> open roles
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500" />
              Fast OTP-verified accounts
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-emerald-500" />
              Seeker, Recruiter & Admin portals
            </span>
          </div>
        </div>
      </section>

      {/* Featured jobs */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Latest Opportunities
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Freshly posted jobs ready for your application.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
          >
            View all jobs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Loading latest jobs..." />
          ) : featuredJobs.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredJobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <div className="card p-10 text-center">
              <Building2 className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No jobs are live right now — or your backend server is offline.
              </p>
              <Link to="/jobs" className="btn-secondary mt-4">
                Open Job Board
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Role CTA strip */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card flex flex-col justify-between bg-slate-900 p-8 text-white">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                For Job Seekers
              </span>
              <h3 className="mt-2 text-2xl font-bold">
                Stand out with a complete profile
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Upload your resume, highlight your skills, save interesting roles, and track application statuses in real time.
              </p>
            </div>
            <div className="mt-6">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
              >
                Create seeker account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="card flex flex-col justify-between bg-indigo-600 p-8 text-white">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                For Recruiters
              </span>
              <h3 className="mt-2 text-2xl font-bold">
                Post roles and manage applicants
              </h3>
              <p className="mt-2 text-sm text-indigo-100">
                Publish jobs in minutes, inspect candidate resumes, and move applicants from Reviewing to Hired effortlessly.
              </p>
            </div>
            <div className="mt-6">
              <Link
                to="/register?role=recruiter"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                Start hiring now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
