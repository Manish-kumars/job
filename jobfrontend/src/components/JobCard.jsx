import { Link } from 'react-router-dom'
import { Briefcase, MapPin, Bookmark, Clock, DollarSign } from 'lucide-react'
import { formatSalary, getCompanyName, timeAgo } from '../utils/format'

export default function JobCard({ job, isSaved = false, onToggleSave, showSave = false }) {
  const company = getCompanyName(job)
  const skills = Array.isArray(job.skills) ? job.skills.slice(0, 4) : []

  return (
    <article className="card group flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">
              {company.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <Link
                to={`/jobs/${job._id}`}
                className="line-clamp-1 text-base font-semibold text-slate-900 transition group-hover:text-indigo-600"
              >
                {job.title}
              </Link>
              <p className="text-sm font-medium text-slate-500">{company}</p>
            </div>
          </div>

          {showSave && (
            <button
              type="button"
              onClick={() => onToggleSave?.(job._id)}
              className={`rounded-lg p-2 transition ${
                isSaved
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
              aria-label={isSaved ? 'Remove saved job' : 'Save job'}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 capitalize">
            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
            {job.jobType || 'full-time'}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 capitalize text-indigo-700">
            {job.workplace || 'on-site'}
          </span>
        </div>

        {skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
            <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
            {formatSalary(job.salaryMin, job.salaryMax)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {timeAgo(job.createdAt)}
          </span>
        </div>

        <Link
          to={`/jobs/${job._id}`}
          className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          View details →
        </Link>
      </div>
    </article>
  )
}
