import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, ChevronLeft, ChevronRight, MapPin, Search, X } from 'lucide-react'
import { jobAPI, savedJobAPI } from '../api/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import JobCard from '../components/JobCard'
import { EmptyState, LoadingSpinner } from '../components/UI'

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { isAuthenticated, role } = useAuth()
  const toast = useToast()

  const [q, setQ] = useState(searchParams.get('q') || '')
  const [location, setLocation] = useState(searchParams.get('location') || '')
  const [type, setType] = useState(searchParams.get('type') || '')
  const [workplace, setWorkplace] = useState(searchParams.get('workplace') || '')
  const page = Number(searchParams.get('page') || 1)

  const [jobs, setJobs] = useState([])
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savedIds, setSavedIds] = useState(new Set())

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await jobAPI.getAll({
        q: searchParams.get('q') || '',
        location: searchParams.get('location') || '',
        type: searchParams.get('type') || '',
        workplace: searchParams.get('workplace') || '',
        page: searchParams.get('page') || 1,
      })
      setJobs(data.jobs || [])
      setMeta({
        total: data.total || 0,
        page: data.page || 1,
        pages: data.pages || 1,
      })
    } catch (err) {
      setError(err.message || 'Unable to load jobs')
      setJobs([])
    } finally {
      setLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  useEffect(() => {
    if (!isAuthenticated || role !== 'seeker') {
      setSavedIds(new Set())
      return
    }
    savedJobAPI
      .getAll()
      .then((data) => {
        const ids = new Set(
          (data.savedJobs || [])
            .map((entry) => entry.job?._id || entry.job)
            .filter(Boolean)
        )
        setSavedIds(ids)
      })
      .catch(() => {})
  }, [isAuthenticated, role])

  const applyFilters = (e) => {
    e?.preventDefault()
    const next = new URLSearchParams()
    if (q.trim()) next.set('q', q.trim())
    if (location.trim()) next.set('location', location.trim())
    if (type) next.set('type', type)
    if (workplace) next.set('workplace', workplace)
    next.set('page', '1')
    setSearchParams(next)
  }

  const clearFilters = () => {
    setQ('')
    setLocation('')
    setType('')
    setWorkplace('')
    setSearchParams({})
  }

  const changePage = (nextPage) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(nextPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleToggleSave = async (jobId) => {
    try {
      if (savedIds.has(jobId)) {
        await savedJobAPI.remove(jobId)
        setSavedIds((prev) => {
          const copy = new Set(prev)
          copy.delete(jobId)
          return copy
        })
        toast.info('Removed from saved jobs')
      } else {
        await savedJobAPI.save(jobId)
        setSavedIds((prev) => new Set(prev).add(jobId))
        toast.success('Job saved')
      }
    } catch (err) {
      toast.error(err.message)
    }
  }

  const hasFilters = Boolean(
    searchParams.get('q') ||
      searchParams.get('location') ||
      searchParams.get('type') ||
      searchParams.get('workplace')
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Find Jobs</h1>
          <p className="mt-1 text-sm text-slate-500">
            {loading ? 'Searching open positions...' : `${meta.total} open position${meta.total === 1 ? '' : 's'} found`}
          </p>
        </div>
        {hasFilters && (
          <button onClick={clearFilters} className="btn-secondary self-start px-3 py-1.5 text-xs">
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      {/* Filters */}
      <form
        onSubmit={applyFilters}
        className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="relative lg:col-span-2">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Title, skill, or company"
            className="input-field pl-10"
          />
        </div>
        <div className="relative">
          <MapPin className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
            className="input-field pl-10"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="input-field px-3"
          >
            <option value="">All types</option>
            <option value="full-time">Full-time</option>
            <option value="internship">Internship</option>
          </select>
          <select
            value={workplace}
            onChange={(e) => setWorkplace(e.target.value)}
            className="input-field px-3"
          >
            <option value="">Any mode</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="on-site">On-site</option>
          </select>
        </div>
        <button type="submit" className="btn-primary">
          Apply Filters
        </button>
      </form>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Fetching jobs..." />
        ) : error ? (
          <EmptyState
            icon={Briefcase}
            title="Could not load jobs"
            description={error}
            action={
              <button onClick={fetchJobs} className="btn-primary">
                Try again
              </button>
            }
          />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No matching jobs found"
            description="Try adjusting your search keywords, location, or workplace filters."
            action={
              hasFilters ? (
                <button onClick={clearFilters} className="btn-secondary">
                  Reset filters
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  showSave={role === 'seeker'}
                  isSaved={savedIds.has(job._id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>

            {meta.pages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  onClick={() => changePage(page - 1)}
                  disabled={page <= 1}
                  className="btn-secondary px-3 py-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <span className="px-3 text-sm font-medium text-slate-600">
                  Page {meta.page} of {meta.pages}
                </span>
                <button
                  onClick={() => changePage(page + 1)}
                  disabled={page >= meta.pages}
                  className="btn-secondary px-3 py-2"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
