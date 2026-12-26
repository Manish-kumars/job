import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, FileText, Mail, MapPin, Phone, Users } from 'lucide-react'
import { applicationAPI, jobAPI } from '../api/services'
import { useToast } from '../context/ToastContext'
import { EmptyState, LoadingSpinner, StatusBadge } from '../components/UI'
import { getProfilePhotoUrl, getResumeUrl, timeAgo } from '../utils/format'

const STATUS_OPTIONS = ['Reviewing', 'Shortlisted', 'Rejected', 'Hired']

export default function RecruiterApplicantsPage() {
  const { jobId } = useParams()
  const toast = useToast()

  const [job, setJob] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [jobRes, appRes] = await Promise.all([
        jobAPI.getById(jobId),
        applicationAPI.getApplicants(jobId),
      ])
      setJob(jobRes.job || null)
      setApplications(appRes.applications || [])
    } catch (err) {
      setError(err.message || 'Could not load applicants')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [jobId])

  const handleStatusChange = async (applicationId, nextStatus) => {
    setUpdatingId(applicationId)
    try {
      await applicationAPI.updateStatus(applicationId, nextStatus)
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId ? { ...app, status: nextStatus } : app
        )
      )
      toast.success(`Status updated to ${nextStatus}`)
    } catch (err) {
      toast.error(err.message || 'Could not update status')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/recruiter"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Recruiter Hub
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Applicants
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {job ? `Reviewing candidates for "${job.title}"` : 'Review incoming applications'}
          </p>
        </div>
        <span className="rounded-xl bg-indigo-50 px-3.5 py-1.5 text-sm font-semibold text-indigo-700">
          {applications.length} applicant{applications.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading applicants..." />
        ) : error ? (
          <EmptyState
            icon={Users}
            title="Could not load applicants"
            description={error}
            action={
              <button onClick={loadData} className="btn-primary">
                Try again
              </button>
            }
          />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applicants yet"
            description="Once candidates apply to this listing, their profiles and resumes will appear here."
          />
        ) : (
          <div className="space-y-4">
            {applications.map((app) => {
              const seeker = app.seeker || {}
              const photo = getProfilePhotoUrl(seeker)
              const resume = getResumeUrl(app) || getResumeUrl(seeker)
              const coverLetter = app.coverLetter || app.coverletter || ''
              const skills = Array.isArray(seeker.skills) ? seeker.skills : []

              return (
                <div key={app._id} className="card p-5 sm:p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-4">
                      {photo ? (
                        <img
                          src={photo}
                          alt={seeker.name}
                          className="h-12 w-12 rounded-2xl object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-base font-bold text-indigo-700">
                          {(seeker.name || 'C').charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="text-lg font-bold text-slate-900">
                            {seeker.name || 'Candidate'}
                          </h2>
                          <StatusBadge status={app.status || 'applied'} />
                        </div>

                        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                          {seeker.email && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="h-3.5 w-3.5" />
                              {seeker.email}
                            </span>
                          )}
                          {seeker.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5" />
                              {seeker.phone}
                            </span>
                          )}
                          {seeker.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {seeker.location}
                            </span>
                          )}
                          <span>Applied {timeAgo(app.createdAt)}</span>
                        </div>

                        {skills.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        {seeker.experience && (
                          <p className="mt-3 text-sm text-slate-600">{seeker.experience}</p>
                        )}

                        {coverLetter && (
                          <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                            <span className="font-semibold text-slate-800">Cover letter: </span>
                            {coverLetter}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 sm:flex-row lg:min-w-[200px] lg:flex-col">
                      <select
                        value={
                          STATUS_OPTIONS.find(
                            (s) => s.toLowerCase() === String(app.status || '').toLowerCase()
                          ) || ''
                        }
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        disabled={updatingId === app._id}
                        className="input-field py-2 text-xs font-semibold"
                      >
                        <option value="" disabled>
                          Update status...
                        </option>
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {resume && (
                        <a
                          href={resume}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary py-2 text-xs"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View Resume
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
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
