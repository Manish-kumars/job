import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authAPI } from '../api/services'
import { normalizeRole } from '../utils/format'

const AuthContext = createContext(null)
const STORAGE_KEY = 'hireflow_user'

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser)

  const persistUser = useCallback((nextUser) => {
    setUser(nextUser)
    if (nextUser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    const handleExpired = () => {
      persistUser(null)
    }
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [persistUser])

  const login = useCallback(
    async (credentials) => {
      const data = await authAPI.login(credentials)
      if (data?.user) {
        persistUser(data.user)
      }
      return data
    },
    [persistUser]
  )

  const verifyOtp = useCallback(
    async (payload) => {
      const data = await authAPI.verifyOtp(payload)
      if (data?.user) {
        persistUser(data.user)
      }
      return data
    },
    [persistUser]
  )

  const logout = useCallback(async () => {
    try {
      await authAPI.logout()
    } catch {
      // Clear local session even if backend logout fails
    } finally {
      persistUser(null)
    }
  }, [persistUser])

  const updateUserLocal = useCallback(
    (patch) => {
      setUser((prev) => {
        const updated = { ...(prev || {}), ...patch }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
        return updated
      })
    },
    []
  )

  const value = {
    user,
    role: user ? normalizeRole(user.role) : null,
    isAuthenticated: Boolean(user),
    login,
    verifyOtp,
    logout,
    updateUserLocal,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
