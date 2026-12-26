import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Briefcase } from 'lucide-react'
import { savedJobAPI } from '../api/services'
import { useToast } from '../context/ToastContext'
import JobCard from '../components/JobCard'
import { EmptyState, LoadingSpinner } from '../components/UI'

export default function SeekerSavedJobsPage() {
  const toast = useToast()
  const [savedJobs, setSavedJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadSaved = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await savedJobAPI.getAll()
      setSavedJobs((data.savedJobs || []).filter((entry) => entry.job))
    } catch (err) {
      setError(err.message || 'Could not load saved jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSaved()
  }, [])

  const handleRemove = async (jobId) => {
    try {
      await savedJobAPI.remove(jobId)
      setSavedJobs((prev) =>
        prev.filter((entry) => (entry.job?._id || entry.job) !== jobId)
      )
      toast.info('Removed from saved jobs')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Saved Jobs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Jobs you bookmarked to revisit and apply to later.
          </p>
        </div>
        <Link to="/jobs" className="btn-secondary">
          <Briefcase className="h-4 w-4" />
          Explore Jobs
        </Link>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading saved jobs..." />
        ) : error ? (
          <EmptyState
            icon={Bookmark}
            title="Unable to load saved jobs"
            description={error}
            action={
              <button onClick={loadSaved} className="btn-primary">
                Try again
              </button>
            }
          />
        ) : savedJobs.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved jobs yet"
            description="Bookmark roles while browsing to compare and apply whenever you're ready."
            action={
              <Link to="/jobs" className="btn-primary">
                Browse jobs
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {savedJobs.map((entry) => (
              <JobCard
                key={entry._id}
                job={entry.job}
                showSave
                isSaved
                onToggleSave={handleRemove}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
