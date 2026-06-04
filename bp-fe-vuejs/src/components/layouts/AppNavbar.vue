<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, Bell, Sun, Moon } from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useDark, useToggle } from '@vueuse/core'

defineProps<{
  sidebarOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle-sidebar'): void
}>()

const route = useRoute()
const { user } = useAuth()
const isDark = useDark()
const toggleDark = useToggle(isDark)

const routeName = computed(() => {
  const name = route.name as string
  if (!name) return ''
  return name.charAt(0).toUpperCase() + name.slice(1)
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
  <header class="h-16 border-b border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md flex items-center justify-between px-6 select-none sticky top-0 z-30 transition-colors duration-300">
    <!-- Left: Hamburger & Page Title -->
    <div class="flex items-center gap-4">
      <button
        class="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-50 cursor-pointer transition-colors active:scale-95"
        @click="emit('toggle-sidebar')"
      >
        <Menu class="w-5 h-5" />
      </button>

      <div class="flex items-center gap-2">
        <span class="text-sm text-slate-400 dark:text-zinc-500 select-none">Pages</span>
        <span class="text-sm text-slate-400 dark:text-zinc-500 select-none">/</span>
        <h1 class="text-sm font-semibold text-slate-900 dark:text-zinc-100 tracking-tight">
          {{ routeName }}
        </h1>
      </div>
    </div>

    <!-- Right: Theme, Notification & User Avatar -->
    <div class="flex items-center gap-3">
      <!-- Theme Switcher Button -->
      <button
        class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-50 cursor-pointer transition-colors active:scale-95"
        @click="toggleDark()"
        aria-label="Toggle Theme"
      >
        <Sun v-if="isDark" class="w-5 h-5" />
        <Moon v-else class="w-5 h-5" />
      </button>

      <!-- Simple Notification Button -->
      <button class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-50 cursor-pointer transition-colors relative">
        <Bell class="w-5 h-5" />
        <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border border-white dark:border-zinc-950"></span>
      </button>

      <!-- Mini profile -->
      <div class="flex items-center gap-2.5 pl-3 border-l border-slate-200 dark:border-zinc-800">
        <div class="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs select-none">
          {{ userInitials }}
        </div>
        <div class="hidden sm:block text-left select-none">
          <p class="text-xs font-semibold text-slate-900 dark:text-zinc-100 leading-none">
            {{ user?.name || 'User' }}
          </p>
          <span class="text-[9px] text-slate-500 dark:text-zinc-400 font-semibold uppercase tracking-wider leading-none mt-0.5 block">
            {{ user?.role }}
          </span>
        </div>
      </div>
    </div>
  </header>
</template>
