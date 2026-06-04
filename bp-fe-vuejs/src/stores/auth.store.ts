import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types/auth.types'
import { authService } from '@/services/auth.service'

// Universal Base64 JWT parser supporting both browser (window.atob) and Node (Buffer)
function decodeJwt(token: string): any {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    let jsonPayload: string
    if (typeof window !== 'undefined' && typeof window.atob === 'function') {
      jsonPayload = decodeURIComponent(
        window.atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      )
    } else {
      jsonPayload = (globalThis as any).Buffer.from(base64, 'base64').toString('utf8')
    }
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Failed to decode JWT:', error)
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  // State (Composition API style)
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const isLoading = ref(false)

  // Getters
  const isAuthenticated = computed(() => !!accessToken.value)

  const permissions = computed<string[]>(() => {
    if (!accessToken.value) return []
    const decoded = decodeJwt(accessToken.value)
    return decoded?.permissions || []
  })

  // Actions
  function setAccessToken(token: string | null): void {
    accessToken.value = token
  }

  function setUser(userData: User | null): void {
    user.value = userData
  }

  function setLoading(loading: boolean): void {
    isLoading.value = loading
  }

  function reset(): void {
    user.value = null
    accessToken.value = null
    isLoading.value = false
  }

  async function login(email: string, password: string): Promise<void> {
    try {
      setLoading(true)
      const data = await authService.login(email, password)
      setAccessToken(data.accessToken)
      setUser(data.user)
    } finally {
      setLoading(false)
    }
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    try {
      setLoading(true)
      await authService.register(name, email, password)
      // Standard: auto login after successful registration if token is returned,
      // or redirect user to login page.
      // Here we just let the views handle redirection to login.
    } finally {
      setLoading(false)
    }
  }

  async function logout(): Promise<void> {
    try {
      setLoading(true)
      // Call endpoint to invalidate the refreshToken in the DB
      await authService.logout()
    } finally {
      reset()
    }
  }

  async function fetchMe(): Promise<void> {
    try {
      setLoading(true)
      const userData = await authService.getMe()
      setUser(userData)
    } catch (error) {
      reset()
      throw error
    } finally {
      setLoading(false)
    }
  }

  function hasPermission(permission: string): boolean {
    return permissions.value.includes(permission)
  }

  return {
    user,
    accessToken,
    isLoading,
    isAuthenticated,
    permissions,
    login,
    register,
    logout,
    fetchMe,
    hasPermission,
    setAccessToken,
    setUser,
    reset,
  }
})
