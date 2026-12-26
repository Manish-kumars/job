import { apiRequest } from './client'

export const authAPI = {
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: payload }),
  verifyOtp: (payload) =>
    apiRequest('/auth/verify-otp', { method: 'POST', body: payload }),
  resendOtp: (payload) =>
    apiRequest('/auth/resend-otp', { method: 'POST', body: payload }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: payload }),
  refresh: () =>
    apiRequest('/auth/refresh', { method: 'POST' }, false),
  logout: () =>
    apiRequest('/auth/logout', { method: 'POST' }, false),
  forgotPassword: (payload) =>
    apiRequest('/auth/forgot-password', { method: 'POST', body: payload }),
  resetPassword: (payload) =>
    apiRequest('/auth/reset-password', { method: 'POST', body: payload }),
}

export const userAPI = {
  updateProfile: (payload) =>
    apiRequest('/users/profile', { method: 'PATCH', body: payload }),
  uploadProfilePhoto: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return apiRequest('/users/profile-photo', { method: 'POST', body: formData })
  },
  uploadResume: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return apiRequest('/users/resume', { method: 'POST', body: formData })
  },
}

export const jobAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        query.set(key, String(value).trim())
      }
    })
    const qs = query.toString()
    return apiRequest(`/jobs${qs ? `?${qs}` : ''}`)
  },
  getById: (id) => apiRequest(`/jobs/${id}`),
  getMine: () => apiRequest('/jobs/recruiter/mine'),
  create: (payload) =>
    apiRequest('/jobs', { method: 'POST', body: payload }),
  update: (id, payload) =>
    apiRequest(`/jobs/${id}`, { method: 'PATCH', body: payload }),
  remove: (id) =>
    apiRequest(`/jobs/${id}`, { method: 'DELETE' }),
}

export const applicationAPI = {
  apply: (jobId, coverLetter = '') =>
    apiRequest(`/applications/${jobId}`, {
      method: 'POST',
      body: { coverLetter },
    }),
  getMine: () => apiRequest('/applications/mine'),
  getApplicants: (jobId) => apiRequest(`/applications/job/${jobId}`),
  updateStatus: (applicationId, status) =>
    apiRequest(`/applications/${applicationId}/status`, {
      method: 'PATCH',
      body: { status },
    }),
}

export const savedJobAPI = {
  getAll: () => apiRequest('/saved-jobs'),
  save: (jobId) =>
    apiRequest(`/saved-jobs/${jobId}`, { method: 'POST' }),
  remove: (jobId) =>
    apiRequest(`/saved-jobs/${jobId}`, { method: 'DELETE' }),
}

export const adminAPI = {
  getStats: () => apiRequest('/admin/stats'),
  getUsers: () => apiRequest('/admin/users'),
  updateUserRole: (userId, role) =>
    apiRequest(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: { role },
    }),
}
