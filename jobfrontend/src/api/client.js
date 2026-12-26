const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

let isRefreshing = false
let refreshQueue = []

const processQueue = (error) => {
  refreshQueue.forEach((promise) => {
    if (error) promise.reject(error)
    else promise.resolve()
  })
  refreshQueue = []
}

async function parseResponse(res) {
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return res.json()
  }
  const text = await res.text()
  return { message: text || res.statusText }
}

export async function apiRequest(path, options = {}, retry = true) {
  const isFormData = options.body instanceof FormData
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  const config = {
    ...options,
    headers,
    credentials: 'include',
  }

  if (options.body && !isFormData && typeof options.body !== 'string') {
    config.body = JSON.stringify(options.body)
  }

  const res = await fetch(`${BASE_URL}${path}`, config)

  if (
    res.status === 401 &&
    retry &&
    !path.startsWith('/auth/refresh') &&
    !path.startsWith('/auth/login')
  ) {
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshQueue.push({
          resolve: () => resolve(apiRequest(path, options, false)),
          reject,
        })
      })
    }

    isRefreshing = true
    try {
      const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!refreshRes.ok) {
        throw new Error('Session expired')
      }
      processQueue(null)
      return apiRequest(path, options, false)
    } catch (err) {
      processQueue(err)
      window.dispatchEvent(new CustomEvent('auth:expired'))
      throw err
    } finally {
      isRefreshing = false
    }
  }

  const data = await parseResponse(res)

  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`)
    error.status = res.status
    error.data = data
    if (res.status === 429) {
      const headerRetry = Number(res.headers.get('retry-after'))
      const bodyRetry = Number(data?.retryAfterSeconds)
      error.retryAfterSeconds =
        Number.isFinite(bodyRetry) && bodyRetry > 0
          ? bodyRetry
          : Number.isFinite(headerRetry) && headerRetry > 0
            ? headerRetry
            : 6 * 60
    }
    throw error
  }

  return data
}
