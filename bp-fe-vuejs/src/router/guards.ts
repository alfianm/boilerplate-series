import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

export function setupGuards(router: Router) {
  router.beforeEach(async (to, _from, next) => {
    const authStore = useAuthStore()

    // If we have an accessToken but the user details are not yet loaded (e.g. on page refresh),
    // we should fetch the current user profile.
    if (authStore.accessToken && !authStore.user && !authStore.isLoading) {
      try {
        await authStore.fetchMe()
      } catch (error) {
        console.error('Failed to fetch current user in navigation guard:', error)
        authStore.reset()
      }
    }

    const isAuthenticated = authStore.isAuthenticated

    if (to.meta.requiresAuth && !isAuthenticated) {
      // Redirect to login page and keep the target redirect query param
      next({
        name: 'login',
        query: { redirect: to.fullPath },
      })
    } else if (to.meta.requiresGuest && isAuthenticated) {
      // Redirect authenticated user away from guest-only pages
      next({ name: 'dashboard' })
    } else if (to.meta.requiresPermission && !authStore.hasPermission(to.meta.requiresPermission as string)) {
      // Redirect unauthorized users away from forbidden pages
      next({ name: 'dashboard' })
    } else {
      next()
    }
  })
}
