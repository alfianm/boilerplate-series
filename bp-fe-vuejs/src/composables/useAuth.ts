import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

export function useAuth() {
  const store = useAuthStore()
  const router = useRouter()

  async function loginAndRedirect(email: string, password: string): Promise<void> {
    await store.login(email, password)
    // Get the redirect target from query parameters, default to /dashboard
    const redirectPath = router.currentRoute.value.query.redirect as string
    await router.push(redirectPath || '/dashboard')
  }

  async function registerAndRedirect(name: string, email: string, password: string): Promise<void> {
    await store.register(name, email, password)
    // Redirect to login page after successful registration
    await router.push('/login')
  }

  async function logoutAndRedirect(): Promise<void> {
    await store.logout()
    await router.push('/login')
  }

  return {
    user: computed(() => store.user),
    isAuthenticated: computed(() => store.isAuthenticated),
    isLoading: computed(() => store.isLoading),
    accessToken: computed(() => store.accessToken),
    permissions: computed(() => store.permissions),
    hasPermission: store.hasPermission,
    loginAndRedirect,
    registerAndRedirect,
    logoutAndRedirect,
    fetchMe: store.fetchMe,
    reset: store.reset,
  }
}
