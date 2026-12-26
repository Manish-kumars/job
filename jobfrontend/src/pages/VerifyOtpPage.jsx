import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { MailCheck, RefreshCw } from 'lucide-react'
import { authAPI } from '../api/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getDashboardPath } from '../utils/format'

function formatCountdown(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  if (mins > 0) return `${mins}m ${String(secs).padStart(2, '0')}s`
  return `${secs}s`
}

export default function VerifyOtpPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { verifyOtp } = useAuth()
  const toast = useToast()

  const [email, setEmail] = useState(searchParams.get('email') || '')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [waitSeconds, setWaitSeconds] = useState(0)

  useEffect(() => {
    if (waitSeconds <= 0) return
    const timer = setInterval(() => {
      setWaitSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [waitSeconds])

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await verifyOtp({ email: email.trim(), otp: otp.trim() })
      toast.success('Email verified successfully!')
      navigate(getDashboardPath(data?.user?.role), { replace: true })
    } catch (err) {
      if (err.status === 429 && err.retryAfterSeconds) {
        setWaitSeconds(err.retryAfterSeconds)
      }
      setError(err.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!email.trim()) {
      setError('Enter your email address first to resend the OTP.')
      return
    }
    if (waitSeconds > 0) return
    setResending(true)
    setError('')
    try {
      await authAPI.resendOtp({ email: email.trim() })
      toast.success('A fresh OTP has been sent to your email.')
    } catch (err) {
      if (err.status === 429 && err.retryAfterSeconds) {
        setWaitSeconds(err.retryAfterSeconds)
      }
      setError(err.message || 'Could not resend OTP')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Verify your email</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter the 6-digit OTP sent to your inbox. Codes expire in 10 minutes.
          </p>
        </div>

        {(error || waitSeconds > 0) && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
            {waitSeconds > 0 && (
              <p className="mt-1 font-semibold">
                Please wait {formatCountdown(waitSeconds)} before requesting another OTP.
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleVerify} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Verification OTP
            </label>
            <input
              type="text"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="input-field text-center font-mono text-lg tracking-[0.4em]"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Verifying...' : 'Verify email'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || waitSeconds > 0}
            className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
            {waitSeconds > 0
              ? `Resend in ${formatCountdown(waitSeconds)}`
              : resending
                ? 'Sending...'
                : 'Resend OTP'}
          </button>
          <Link to="/login" className="text-slate-500 hover:text-slate-800">
            Back to Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
