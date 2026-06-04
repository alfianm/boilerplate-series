<script setup lang="ts">
import { useDark, useToggle } from '@vueuse/core'
import { Sun, Moon } from 'lucide-vue-next'

const isDark = useDark()
const toggleDark = useToggle(isDark)
</script>

<template>
  <div class="min-h-screen w-full flex flex-col md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans relative">
    <!-- Top-right theme toggle -->
    <div class="absolute top-4 right-4 z-50">
      <button
        class="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-50 shadow-md cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center"
        @click="toggleDark()"
        aria-label="Toggle Theme"
      >
        <Sun v-if="isDark" class="w-5 h-5 animate-pulse" />
        <Moon v-else class="w-5 h-5" />
      </button>
    </div>

    <!-- Left side: Decorative Panel (Desktop Only) -->
    <div class="hidden md:flex md:w-1/2 relative bg-primary items-center justify-center p-12 overflow-hidden select-none">
      <!-- Decorative backgrounds -->
      <div class="absolute inset-0 bg-gradient-to-tr from-primary to-blue-700"></div>
      <div class="absolute -top-40 -left-40 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
      <div class="absolute -bottom-40 -right-40 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse delay-700"></div>
      
      <div class="relative z-10 text-white max-w-lg space-y-6 text-center md:text-left">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-semibold tracking-wider uppercase">
          ⚡ Vue 3 Premium Boilerplate
        </div>
        <h1 class="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
          Unlock your next big application idea.
        </h1>
        <p class="text-white/80 text-lg font-light leading-relaxed">
          A production-ready starter kit powered by Vue 3, Vite, strict TypeScript, Tailwind CSS v4, and shadcn-vue.
        </p>
        
        <div class="pt-8 border-t border-white/10 flex items-center gap-6">
          <div>
            <p class="text-2xl font-bold text-white">100%</p>
            <p class="text-white/60 text-xs uppercase tracking-wider">Type Safe</p>
          </div>
          <div class="w-px h-8 bg-white/20"></div>
          <div>
            <p class="text-2xl font-bold text-white">&lt; 30m</p>
            <p class="text-white/60 text-xs uppercase tracking-wider">Setup time</p>
          </div>
          <div class="w-px h-8 bg-white/20"></div>
          <div>
            <p class="text-2xl font-bold text-white">SPA</p>
            <p class="text-white/60 text-xs uppercase tracking-wider">Architecture</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Right side: Auth Form Container -->
    <div class="flex-1 flex items-center justify-center p-6 sm:p-12 md:w-1/2">
      <div class="w-full max-w-md">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
