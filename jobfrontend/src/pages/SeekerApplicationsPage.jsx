import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Clock, FileText, MapPin } from 'lucide-react'
import { applicationAPI } from '../api/services'
import { EmptyState, LoadingSpinner, StatusBadge } from '../components/UI'
import { getCompanyName, timeAgo } from '../utils/format'

export default function SeekerApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadApplications = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await applicationAPI.getMine()
      setApplications(data.applications || [])
    } catch (err) {
      setError(err.message || 'Could not load applications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApplications()
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            My Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track the status of every job you&apos;ve applied to.
          </p>
        </div>
        <Link to="/jobs" className="btn-primary">
          <Briefcase className="h-4 w-4" />
          Browse more jobs
        </Link>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading your applications..." />
        ) : error ? (
          <EmptyState
            icon={FileText}
            title="Unable to load applications"
            description={error}
            action={
              <button onClick={loadApplications} className="btn-primary">
                Try again
              </button>
            }
          />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No applications yet"
            description="Start exploring open positions and submit your first application."
            action={
              <Link to="/jobs" className="btn-primary">
                Find jobs
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {applications.map((app) => {
              const job = app.job || app.Job || {}
              const company = getCompanyName(job)
              return (
                <div
                  key={app._id}
                  className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">
                      {company.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <Link
                        to={job._id ? `/jobs/${job._id}` : '#'}
                        className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {job.title || 'Job Listing'}
                      </Link>
                      <p className="text-sm font-medium text-slate-500">{company}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        {job.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {job.location}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          Applied {timeAgo(app.createdAt)}
                        </span>
                      </div>
                      {(app.coverLetter || app.coverletter) && (
                        <p className="mt-2 line-clamp-2 max-w-xl text-xs text-slate-500">
                          &ldquo;{app.coverLetter || app.coverletter}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                    <StatusBadge status={app.status || 'applied'} />
                    {job._id && (
                      <Link
                        to={`/jobs/${job._id}`}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        View job →
                      </Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
