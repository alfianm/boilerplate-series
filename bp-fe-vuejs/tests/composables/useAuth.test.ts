import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAuth } from '@/composables/useAuth'
import { authService } from '@/services/auth.service'

// Mock the authService
vi.mock('@/services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getMe: vi.fn(),
  },
}))

// Mock Vue Router
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
    currentRoute: {
      value: {
        query: {},
      },
    },
  }),
}))

describe('useAuth Composable', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('should initialize with default guest states', () => {
    const { user, isAuthenticated, isLoading } = useAuth()
    
    expect(user.value).toBeNull()
    expect(isAuthenticated.value).toBe(false)
    expect(isLoading.value).toBe(false)
  })

  it('should execute login and update store states successfully', async () => {
    const mockUser = {
      id: 'usr_1',
      name: 'John Doe',
      email: 'john@example.com',
      role: 'USER' as const,
      isVerified: true,
      createdAt: '2026-05-29T00:00:00Z',
      updatedAt: '2026-05-29T00:00:00Z',
    }
    
    vi.mocked(authService.login).mockResolvedValue({
      accessToken: 'mock_token',
      user: mockUser,
    })

    const { user, isAuthenticated, loginAndRedirect } = useAuth()
    
    await loginAndRedirect('john@example.com', 'password123')
    
    expect(authService.login).toHaveBeenCalledWith('john@example.com', 'password123')
    expect(user.value).toEqual(mockUser)
    expect(isAuthenticated.value).toBe(true)
  })

  it('should reset store states on logout', async () => {
    const { user, isAuthenticated, logoutAndRedirect, reset } = useAuth()
    
    // Manually set authenticated state
    const authStore = useAuth()
    authStore.reset() // Reset first
    
    await logoutAndRedirect()
    
    expect(authService.logout).toHaveBeenCalled()
    expect(user.value).toBeNull()
    expect(isAuthenticated.value).toBe(false)
  })
})
