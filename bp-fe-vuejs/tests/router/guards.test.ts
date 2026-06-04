import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { setupGuards } from '@/router/guards'
import { useAuthStore } from '@/stores/auth.store'

const mockStore = {
  accessToken: '',
  user: null as any,
  isAuthenticated: false,
  isLoading: false,
  permissions: [] as string[],
  hasPermission: vi.fn((p: string) => mockStore.permissions.includes(p)),
  fetchMe: vi.fn(),
  reset: vi.fn(),
}

vi.mock('@/stores/auth.store', () => {
  return {
    useAuthStore: vi.fn(() => mockStore),
  }
})

describe('Navigation Guards', () => {
  let mockRouter: any
  let beforeEachHook: any

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()

    // Reset default mock values
    mockStore.accessToken = ''
    mockStore.user = null
    mockStore.isAuthenticated = false
    mockStore.isLoading = false
    mockStore.permissions = []

    mockRouter = {
      beforeEach: vi.fn((fn) => {
        beforeEachHook = fn
      }),
    }
    setupGuards(mockRouter)
  })

  it('should redirect non-authenticated user to login for requiresAuth routes', async () => {
    mockStore.isAuthenticated = false
    mockStore.accessToken = ''
    mockStore.user = null

    const to = { meta: { requiresAuth: true }, fullPath: '/dashboard' }
    const from = {}
    const next = vi.fn()

    await beforeEachHook(to, from, next)

    expect(next).toHaveBeenCalledWith({
      name: 'login',
      query: { redirect: '/dashboard' },
    })
  })

  it('should redirect unauthorized user to dashboard for requiresPermission routes', async () => {
    mockStore.isAuthenticated = true
    mockStore.accessToken = 'token'
    mockStore.permissions = ['users:read']

    const to = { meta: { requiresAuth: true, requiresPermission: 'roles:manage' }, fullPath: '/roles' }
    const from = {}
    const next = vi.fn()

    await beforeEachHook(to, from, next)

    expect(next).toHaveBeenCalledWith({ name: 'dashboard' })
  })

  it('should allow authorized user to access requiresPermission routes', async () => {
    mockStore.isAuthenticated = true
    mockStore.accessToken = 'token'
    mockStore.permissions = ['users:read', 'roles:manage']

    const to = { meta: { requiresAuth: true, requiresPermission: 'roles:manage' }, fullPath: '/roles' }
    const from = {}
    const next = vi.fn()

    await beforeEachHook(to, from, next)

    expect(next).toHaveBeenCalledWith()
  })
})
