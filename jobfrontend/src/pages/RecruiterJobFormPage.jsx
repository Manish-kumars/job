import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { jobAPI } from '../api/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { LoadingSpinner } from '../components/UI'
import { getCompanyName, parseListInput } from '../utils/format'

export default function RecruiterJobFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()

  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    title: '',
    companyName: getCompanyName(user) !== 'Company' ? getCompanyName(user) : '',
    location: '',
    jobType: 'full-time',
    workplace: 'on-site',
    salaryMin: '',
    salaryMax: '',
    description: '',
    requirements: '',
    skills: '',
    status: 'open',
  })

  useEffect(() => {
    if (!isEdit) return
    let active = true
    jobAPI
      .getById(id)
      .then((data) => {
        if (!active || !data.job) return
        const j = data.job
        setForm({
          title: j.title || '',
          companyName: j.companyName || j.companyname || '',
          location: j.location || '',
          jobType: j.jobType || 'full-time',
          workplace: j.workplace || 'on-site',
          salaryMin: j.salaryMin ?? '',
          salaryMax: j.salaryMax ?? '',
          description: j.description || '',
          requirements: Array.isArray(j.requirements) ? j.requirements.join('\n') : '',
          skills: Array.isArray(j.skills) ? j.skills.join(', ') : '',
          status: j.status || 'open',
        })
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load job')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, isEdit])

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const payload = {
      title: form.title.trim(),
      companyName: form.companyName.trim(),
      location: form.location.trim(),
      jobType: form.jobType,
      workplace: form.workplace,
      salaryMin: form.salaryMin !== '' ? Number(form.salaryMin) : undefined,
      salaryMax: form.salaryMax !== '' ? Number(form.salaryMax) : undefined,
      description: form.description.trim(),
      requirements: parseListInput(form.requirements),
      skills: parseListInput(form.skills),
      ...(isEdit ? { status: form.status } : {}),
    }

    try {
      if (isEdit) {
        await jobAPI.update(id, payload)
        toast.success('Job updated successfully!')
      } else {
        await jobAPI.create(payload)
        toast.success('Job posted successfully!')
      }
      navigate('/recruiter')
    } catch (err) {
      setError(err.message || 'Failed to save job')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <LoadingSpinner label="Loading job details..." />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/recruiter"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Recruiter Hub
      </Link>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {isEdit ? 'Edit Job Posting' : 'Post a New Job'}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Provide clear details to attract the right candidates faster.
      </p>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5 p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={handleChange('title')}
              placeholder="e.g. Full-Stack JavaScript Developer"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={handleChange('companyName')}
              placeholder="e.g. Acme Technologies"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Location *
            </label>
            <input
              type="text"
              required
              value={form.location}
              onChange={handleChange('location')}
              placeholder="e.g. Bengaluru, India"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Job Type
            </label>
            <select
              value={form.jobType}
              onChange={handleChange('jobType')}
              className="input-field"
            >
              <option value="full-time">Full-time</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Workplace Mode
            </label>
            <select
              value={form.workplace}
              onChange={handleChange('workplace')}
              className="input-field"
            >
              <option value="on-site">On-site</option>
              <option value="hybrid">Hybrid</option>
              <option value="remote">Remote</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Minimum Salary (USD/yr)
            </label>
            <input
              type="number"
              min="0"
              value={form.salaryMin}
              onChange={handleChange('salaryMin')}
              placeholder="e.g. 60000"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Maximum Salary (USD/yr)
            </label>
            <input
              type="number"
              min="0"
              value={form.salaryMax}
              onChange={handleChange('salaryMax')}
              placeholder="e.g. 95000"
              className="input-field"
            />
          </div>

          {isEdit && (
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                value={form.status}
                onChange={handleChange('status')}
                className="input-field"
              >
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Description *
          </label>
          <textarea
            rows={5}
            required
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Describe the role, responsibilities, and team..."
            className="input-field resize-y"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Requirements (one per line or comma-separated)
          </label>
          <textarea
            rows={4}
            value={form.requirements}
            onChange={handleChange('requirements')}
            placeholder={'2+ years of React experience\nStrong understanding of REST APIs'}
            className="input-field resize-y"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Skills (comma-separated)
          </label>
          <input
            type="text"
            value={form.skills}
            onChange={handleChange('skills')}
            placeholder="React, Node.js, Express, MongoDB, Redis"
            className="input-field"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <Link to="/recruiter" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className="btn-primary px-6">
            <Save className="h-4 w-4" />
            {submitting
              ? isEdit
                ? 'Saving...'
                : 'Publishing...'
              : isEdit
                ? 'Save Changes'
                : 'Publish Job'}
          </button>
        </div>
      </form>
    </div>
  )
}
