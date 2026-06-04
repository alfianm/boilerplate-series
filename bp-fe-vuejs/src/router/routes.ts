import type { RouteRecordRaw } from 'vue-router'
import AuthLayout from '@/components/layouts/AuthLayout.vue'
import AppLayout from '@/components/layouts/AppLayout.vue'
import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import ForgotPasswordView from '@/views/auth/ForgotPasswordView.vue'
import DashboardView from '@/views/dashboard/DashboardView.vue'
import ProfileView from '@/views/profile/ProfileView.vue'
import NotFoundView from '@/views/errors/NotFoundView.vue'

export const routes: RouteRecordRaw[] = [
  // Public routes (auth layout)
  {
    path: '/login',
    component: AuthLayout,
    meta: { requiresGuest: true },
    children: [
      { path: '', name: 'login', component: LoginView },
    ],
  },
  {
    path: '/register',
    component: AuthLayout,
    meta: { requiresGuest: true },
    children: [
      { path: '', name: 'register', component: RegisterView },
    ],
  },
  {
    path: '/forgot-password',
    component: AuthLayout,
    meta: { requiresGuest: true },
    children: [
      { path: '', name: 'forgot-password', component: ForgotPasswordView },
    ],
  },

  // Protected routes (app layout dengan sidebar)
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', name: 'dashboard', component: DashboardView },
      { path: 'profile', name: 'profile', component: ProfileView },
      { path: 'users', name: 'users', component: () => import('@/views/users/UserManagementView.vue'), meta: { requiresPermission: 'users:read' } },
      { path: 'roles', name: 'roles', component: () => import('@/views/roles/RoleManagementView.vue'), meta: { requiresPermission: 'roles:manage' } },
    ],
  },

  // Catch-all 404
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }
]
