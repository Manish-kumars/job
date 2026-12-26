import { useState } from 'react'
import { Camera, FileText, Save, Upload } from 'lucide-react'
import { userAPI } from '../api/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import {
  getCompanyName,
  getCompanyWebsite,
  getProfilePhotoUrl,
  getResumeUrl,
  getUserHeadline,
  parseListInput,
} from '../utils/format'

export default function ProfilePage() {
  const { user, role, updateUserLocal } = useAuth()
  const toast = useToast()

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    headline: getUserHeadline(user),
    skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
    experience: user?.experience || '',
    companyName: user?.companyName || user?.companyname || '',
    companyWebsite: getCompanyWebsite(user),
    companyDescription: user?.companyDescription || '',
  })

  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingResume, setUploadingResume] = useState(false)

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        headline: form.headline.trim(),
        skills: parseListInput(form.skills),
        experience: form.experience.trim(),
        ...(role === 'recruiter'
          ? {
              companyName: form.companyName.trim(),
              companyWebsite: form.companyWebsite.trim(),
              companyDescription: form.companyDescription.trim(),
            }
          : {}),
      }
      await userAPI.updateProfile(payload)
      updateUserLocal(payload)
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error(err.message || 'Could not update profile')
    } finally {
      setSaving(false)
    }
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPhoto(true)
    try {
      const data = await userAPI.uploadProfilePhoto(file)
      if (data.profilePhoto) {
        updateUserLocal({ profilePhoto: data.profilePhoto })
      }
      toast.success('Profile photo uploaded!')
    } catch (err) {
      toast.error(err.message || 'Photo upload failed')
    } finally {
      setUploadingPhoto(false)
      e.target.value = ''
    }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingResume(true)
    try {
      const data = await userAPI.uploadResume(file)
      if (data.resume) {
        updateUserLocal({ resume: data.resume })
      }
      toast.success('Resume uploaded successfully!')
    } catch (err) {
      toast.error(err.message || 'Resume upload failed')
    } finally {
      setUploadingResume(false)
      e.target.value = ''
    }
  }

  const photoUrl = getProfilePhotoUrl(user)
  const resumeUrl = getResumeUrl(user)

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Keep your profile details, photo, and documents up to date.
        </p>
      </div>

      {/* Photo & Resume cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="card flex items-center gap-4 p-5">
          <div className="relative">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={user?.name}
                className="h-16 w-16 rounded-2xl object-cover ring-2 ring-slate-100"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-xl font-bold text-indigo-700">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-slate-900">Profile Photo</h2>
            <p className="text-xs text-slate-500">PNG or JPG up to 5 MB</p>
            <label className="btn-secondary mt-2.5 cursor-pointer px-3 py-1.5 text-xs">
              <Camera className="h-3.5 w-3.5" />
              {uploadingPhoto ? 'Uploading...' : 'Upload photo'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
              />
            </label>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <FileText className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-slate-900">Resume / CV</h2>
            <p className="text-xs text-slate-500">
              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-indigo-600 hover:underline"
                >
                  View current resume ↗
                </a>
              ) : (
                'Upload PDF/DOC for fast applications'
              )}
            </p>
            <label className="btn-secondary mt-2.5 cursor-pointer px-3 py-1.5 text-xs">
              <Upload className="h-3.5 w-3.5" />
              {uploadingResume ? 'Uploading...' : 'Upload resume'}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={handleResumeUpload}
                disabled={uploadingResume}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Main profile form */}
      <form onSubmit={handleSave} className="card mt-6 space-y-5 p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
            <p className="text-xs text-slate-500">
              Signed in as {user?.email} ({role})
            </p>
          </div>
          {role === 'recruiter' && getCompanyName(user) !== 'Company' && (
            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {getCompanyName(user)}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={handleChange('name')}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Phone
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={handleChange('phone')}
              placeholder="+1 555 000 0000"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={handleChange('location')}
              placeholder="City, Country"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Headline
            </label>
            <input
              type="text"
              value={form.headline}
              onChange={handleChange('headline')}
              placeholder="e.g. Senior Frontend Engineer"
              className="input-field"
            />
          </div>
        </div>

        {role !== 'recruiter' && (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={form.skills}
                onChange={handleChange('skills')}
                placeholder="React, Node.js, MongoDB, TypeScript"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Experience Summary
              </label>
              <textarea
                rows={4}
                value={form.experience}
                onChange={handleChange('experience')}
                placeholder="Share your work history, notable projects, and achievements..."
                className="input-field resize-none"
              />
            </div>
          </>
        )}

        {role === 'recruiter' && (
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <h3 className="text-base font-bold text-slate-900">Company Details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Company Name
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={handleChange('companyName')}
                  placeholder="Acme Inc."
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Company Website
                </label>
                <input
                  type="text"
                  value={form.companyWebsite}
                  onChange={handleChange('companyWebsite')}
                  placeholder="https://acme.com"
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Company Description
              </label>
              <textarea
                rows={4}
                value={form.companyDescription}
                onChange={handleChange('companyDescription')}
                placeholder="Tell candidates about your team, culture, and mission..."
                className="input-field resize-none"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary px-6">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
