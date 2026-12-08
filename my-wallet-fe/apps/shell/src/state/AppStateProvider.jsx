import React, { useCallback, useMemo, useState } from 'react'
import { AppStateContext, apiRequest, apiRoutes } from '@walletx/shared'

const STORAGE_KEYS = {
  token: 'walletx.auth.token',
  user: 'walletx.user',
}

function readStoredValue(key) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

function getStoredToken() {
  const storedToken = localStorage.getItem(STORAGE_KEYS.token)
  if (!storedToken) {
    return null
  }

  try {
    const parsedToken = JSON.parse(storedToken)
    return typeof parsedToken === 'string' ? parsedToken : storedToken
  } catch {
    return storedToken
  }
}

function getStoredUser() {
  return (
    readStoredValue(STORAGE_KEYS.user) ??
    readStoredValue('walletx_user') ??
    { name: 'WalletX User', email: 'user@walletx.test' }
  )
}

function getUserProfile(value) {
  const profile = value?.user ?? value
  if (
    typeof profile?.id !== 'string' ||
    !profile.id.trim() ||
    typeof profile.name !== 'string' ||
    !profile.name.trim() ||
    typeof profile.email !== 'string' ||
    !profile.email.trim()
  ) {
    return null
  }

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
  }
}

export function AppStateProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken())
  const [user, setUser] = useState(() => getStoredUser())

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken)
    setUser(nextUser)

    if (nextToken) {
      localStorage.setItem(STORAGE_KEYS.token, nextToken)
    } else {
      localStorage.removeItem(STORAGE_KEYS.token)
    }

    if (nextUser) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(STORAGE_KEYS.user)
    }
  }, [])

  const logout = useCallback(() => {
    persistSession(null, null)
  }, [persistSession])

  const login = useCallback(async ({ email, password }) => {
    const response = await apiRequest(apiRoutes.auth.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    const nextToken = response?.token || response?.accessToken || response?.jwt
    const nextUser = getUserProfile(response?.user)

    if (!nextToken) {
      throw new Error('Authentication response did not include a JWT.')
    }
    if (!nextUser) {
      throw new Error('Authentication response did not include a valid user profile.')
    }

    persistSession(nextToken, nextUser)
    return nextUser
  }, [persistSession])

  const register = useCallback(async ({ name, email, password }) => {
    const response = await apiRequest(apiRoutes.auth.register, {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })

    const nextToken = response?.token || response?.accessToken || response?.jwt
    const nextUser = getUserProfile(response)

    if (!nextUser) {
      throw new Error('Registration response did not include a valid user profile.')
    }

    if (nextToken) {
      persistSession(nextToken, nextUser)
    }

    return { ...nextUser, token: nextToken }
  }, [persistSession])

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      user,
      token,
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}
