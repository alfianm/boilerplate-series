<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { LayoutDashboard, User, LogOut, Users, Shield } from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'

defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const route = useRoute()
const { user, hasPermission, logoutAndRedirect } = useAuth()

const navItems = computed(() => {
  const items = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      active: computed(() => route.path === '/dashboard'),
    },
  ]

  if (hasPermission('users:read')) {
    items.push({
      name: 'Users',
      path: '/users',
      icon: Users,
      active: computed(() => route.path === '/users'),
    })
  }

  if (hasPermission('roles:manage')) {
    items.push({
      name: 'Roles & Permissions',
      path: '/roles',
      icon: Shield,
      active: computed(() => route.path === '/roles'),
    })
  }

  items.push({
    name: 'Profile',
    path: '/profile',
    icon: User,
    active: computed(() => route.path === '/profile'),
  })

  return items
})

const userInitials = computed(() => {
  if (!user.value?.name) return 'U'
  return user.value.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
})
</script>

<template>
  <!-- Mobile Backdrop -->
  <div
    v-if="isOpen"
    class="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden transition-all duration-300"
    @click="emit('close')"
  ></div>

  <!-- Sidebar Panel -->
  <aside
    :class="[
      'fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-zinc-950 border-r border-slate-200 dark:border-zinc-800 flex flex-col transition-transform duration-300 lg:static lg:translate-x-0',
      isOpen ? 'translate-x-0' : '-translate-x-full',
    ]"
  >
    <!-- Header -->
    <div class="h-16 flex items-center px-6 border-b border-slate-200 dark:border-zinc-800">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-black text-lg shadow-md shadow-primary/20">
          V
        </div>
        <span class="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-zinc-100 dark:to-zinc-300 tracking-tight">
          Vue Boilerplate
        </span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        :class="[
          'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative',
          item.active.value
            ? 'bg-primary/5 text-primary font-semibold'
            : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900 hover:text-slate-900 dark:hover:text-zinc-50',
        ]"
        @click="emit('close')"
      >
        <!-- Active indicator -->
        <div
          v-if="item.active.value"
          class="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r-md bg-primary"
        ></div>
        
        <component :is="item.icon" class="w-4 h-4 transition-transform group-hover:scale-110" />
        {{ item.name }}
      </router-link>
    </nav>

    <!-- User Footer -->
    <div class="p-4 border-t border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-950/20">
      <div class="flex items-center gap-3 px-2 py-1.5 mb-3">
        <div class="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-semibold border border-primary/20 select-none shadow-sm">
          {{ userInitials }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold text-slate-900 dark:text-zinc-100 truncate">
            {{ user?.name || 'User' }}
          </p>
          <p class="text-xs text-slate-500 dark:text-zinc-400 truncate">
            {{ user?.email }}
          </p>
        </div>
      </div>
      <button
        class="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-destructive/5 dark:hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20 text-slate-700 dark:text-zinc-300 text-sm font-medium transition-all duration-200 cursor-pointer active:scale-95"
        @click="logoutAndRedirect"
      >
        <LogOut class="w-4 h-4" />
        Sign Out
      </button>
    </div>
  </aside>
</template>
