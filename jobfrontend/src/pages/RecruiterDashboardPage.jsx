import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  Edit3,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'
import { jobAPI } from '../api/services'
import { useToast } from '../context/ToastContext'
import { EmptyState, LoadingSpinner, StatusBadge } from '../components/UI'
import { formatSalary, getCompanyName, timeAgo } from '../utils/format'

export default function RecruiterDashboardPage() {
  const toast = useToast()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const loadJobs = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await jobAPI.getMine()
      setJobs(data.jobs || [])
    } catch (err) {
      setError(err.message || 'Could not load your jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadJobs()
  }, [])

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open'
    setBusyId(job._id)
    try {
      const data = await jobAPI.update(job._id, { status: nextStatus })
      setJobs((prev) =>
        prev.map((j) => (j._id === job._id ? data.job || { ...j, status: nextStatus } : j))
      )
      toast.success(`Job marked as ${nextStatus}`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job posting? This action cannot be undone.')) return
    setBusyId(jobId)
    try {
      await jobAPI.remove(jobId)
      setJobs((prev) => prev.filter((j) => j._id !== jobId))
      toast.success('Job deleted')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const openCount = jobs.filter((j) => j.status !== 'closed').length
  const closedCount = jobs.length - openCount

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Recruiter Hub
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your job postings and review incoming candidates.
          </p>
        </div>
        <Link to="/recruiter/post-job" className="btn-primary">
          <Plus className="h-4 w-4" />
          Post New Job
        </Link>
      </div>

      {/* Quick stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Listings
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{jobs.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Open Roles
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{openCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
            Closed Roles
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{closedCount}</p>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading your job postings..." />
        ) : error ? (
          <EmptyState
            icon={Briefcase}
            title="Could not load postings"
            description={error}
            action={
              <button onClick={loadJobs} className="btn-primary">
                Try again
              </button>
            }
          />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="You haven't posted any jobs yet"
            description="Create your first job listing to start receiving applications from qualified candidates."
            action={
              <Link to="/recruiter/post-job" className="btn-primary">
                <Plus className="h-4 w-4" />
                Post a job
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="card flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/jobs/${job._id}`}
                      className="text-lg font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {job.title}
                    </Link>
                    <StatusBadge status={job.status || 'open'} />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{getCompanyName(job)}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.location}
                    </span>
                    <span className="capitalize">{job.jobType || 'full-time'}</span>
                    <span className="capitalize">{job.workplace || 'on-site'}</span>
                    <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                    <span>Posted {timeAgo(job.createdAt)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/recruiter/jobs/${job._id}/applicants`}
                    className="btn-primary px-3.5 py-2 text-xs"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Applicants
                  </Link>
                  <Link
                    to={`/recruiter/jobs/${job._id}/edit`}
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    onClick={() => handleToggleStatus(job)}
                    disabled={busyId === job._id}
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    {job.status === 'open' ? 'Close' : 'Reopen'}
                  </button>
                  <button
                    onClick={() => handleDelete(job._id)}
                    disabled={busyId === job._id}
                    className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                    aria-label="Delete job"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
