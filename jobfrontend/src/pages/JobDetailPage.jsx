import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  MapPin,
  Send,
} from 'lucide-react'
import { applicationAPI, jobAPI, savedJobAPI } from '../api/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { LoadingSpinner, StatusBadge } from '../components/UI'
import {
  formatSalary,
  getCompanyName,
  getCompanyWebsite,
  timeAgo,
} from '../utils/format'

export default function JobDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, role } = useAuth()
  const toast = useToast()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [coverLetter, setCoverLetter] = useState('')
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    jobAPI
      .getById(id)
      .then((data) => {
        if (active) setJob(data.job || null)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Job not found')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (!isAuthenticated || role !== 'seeker') return
    savedJobAPI
      .getAll()
      .then((data) => {
        const exists = (data.savedJobs || []).some(
          (item) => (item.job?._id || item.job) === id
        )
        setIsSaved(exists)
      })
      .catch(() => {})
  }, [id, isAuthenticated, role])

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setSaving(true)
    try {
      if (isSaved) {
        await savedJobAPI.remove(id)
        setIsSaved(false)
        toast.info('Removed from saved jobs')
      } else {
        await savedJobAPI.save(id)
        setIsSaved(true)
        toast.success('Job saved to your list')
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleApply = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setApplying(true)
    try {
      await applicationAPI.apply(id, coverLetter)
      setApplied(true)
      setCoverLetter('')
      toast.success('Application submitted successfully!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingSpinner label="Loading job details..." />
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Job not available</h1>
        <p className="mt-2 text-sm text-slate-500">{error || 'This listing may have been removed.'}</p>
        <Link to="/jobs" className="btn-primary mt-6">
          Back to Jobs
        </Link>
      </div>
    )
  }

  const company = getCompanyName(job)
  const website = getCompanyWebsite(job)
  const requirements = Array.isArray(job.requirements) ? job.requirements : []
  const skills = Array.isArray(job.skills) ? job.skills : []

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to job listings
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        {/* Main details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-700">
                  {company.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">{company}</span>
                    {website && (
                      <a
                        href={website.startsWith('http') ? website : `https://${website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                      >
                        Website
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <StatusBadge status={job.status || 'open'} />
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {job.location}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 capitalize">
                <Briefcase className="h-3.5 w-3.5 text-slate-500" />
                {job.jobType || 'full-time'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 capitalize text-indigo-700">
                {job.workplace || 'on-site'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
                <DollarSign className="h-3.5 w-3.5" />
                {formatSalary(job.salaryMin, job.salaryMax)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                Posted {timeAgo(job.createdAt)}
              </span>
            </div>

            <hr className="my-6 border-slate-100" />

            <section>
              <h2 className="text-base font-bold text-slate-900">Job Description</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                {job.description}
              </p>
            </section>

            {requirements.length > 0 && (
              <section className="mt-7">
                <h2 className="text-base font-bold text-slate-900">Requirements</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  {requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {skills.length > 0 && (
              <section className="mt-7">
                <h2 className="text-base font-bold text-slate-900">Skills</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Apply sidebar */}
        <aside className="space-y-4">
          <div className="card sticky top-24 p-6">
            <h2 className="text-lg font-bold text-slate-900">Apply for this role</h2>

            {!isAuthenticated ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-slate-500">
                  Sign in with your seeker account to submit an application and save this job.
                </p>
                <Link to="/login" className="btn-primary w-full">
                  Sign in to apply
                </Link>
                <Link to="/register" className="btn-secondary w-full">
                  Create account
                </Link>
              </div>
            ) : role === 'seeker' ? (
              applied ? (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                  <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600" />
                  <p className="mt-2 text-sm font-semibold text-emerald-900">
                    Application submitted!
                  </p>
                  <Link
                    to="/seeker/applications"
                    className="mt-3 inline-block text-xs font-semibold text-emerald-700 underline"
                  >
                    Track in My Applications
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleApply} className="mt-4 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Cover Letter (optional)
                    </label>
                    <textarea
                      rows={5}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Briefly explain why you're a great fit for this position..."
                      className="input-field resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={applying || job.status === 'closed'}
                    className="btn-primary w-full"
                  >
                    <Send className="h-4 w-4" />
                    {applying ? 'Submitting...' : 'Submit Application'}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    disabled={saving}
                    className="btn-secondary w-full"
                  >
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-indigo-600 text-indigo-600' : ''}`} />
                    {isSaved ? 'Saved' : 'Save Job'}
                  </button>
                  <p className="text-center text-xs text-slate-400">
                    Your uploaded resume from your{' '}
                    <Link to="/profile" className="text-indigo-600 hover:underline">
                      Profile
                    </Link>{' '}
                    will be attached automatically.
                  </p>
                </form>
              )
            ) : (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                You are signed in as a <strong className="capitalize">{role}</strong>. Switch to a seeker account to apply for jobs.
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
