<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { Home, ArrowLeft } from 'lucide-vue-next'

const router = useRouter()
const { isAuthenticated } = useAuth()

function goHome() {
  if (isAuthenticated.value) {
    router.push('/dashboard')
  } else {
    router.push('/login')
  }
}

function goBack() {
  router.back()
}
</script>

<template>
  <div class="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-zinc-950 px-6 font-sans select-none overflow-hidden relative">
    <!-- Decorative glowing blobs -->
    <div class="absolute w-96 h-96 bg-primary/10 rounded-full blur-3xl -top-20 -left-20 animate-pulse"></div>
    <div class="absolute w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -bottom-20 -right-20 animate-pulse delay-1000"></div>

    <div class="max-w-md w-full text-center space-y-6 relative z-10">
      <!-- Glow 404 Number -->
      <div class="relative">
        <h1 class="text-[120px] font-black leading-none bg-clip-text text-transparent bg-gradient-to-b from-primary to-primary/40 tracking-tighter drop-shadow-md">
          404
        </h1>
        <div class="absolute inset-0 flex items-center justify-center blur-2xl opacity-30 select-none pointer-events-none">
          <span class="text-[120px] font-black leading-none text-primary">404</span>
        </div>
      </div>

      <!-- Messages -->
      <div class="space-y-2">
        <h2 class="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Page Not Found
        </h2>
        <p class="text-sm sm:text-base text-muted-foreground leading-relaxed">
          The page you are looking for doesn't exist, has been moved, or is temporarily unavailable.
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
        <Button
          variant="outline"
          class="w-full sm:w-auto flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          @click="goBack"
        >
          <ArrowLeft class="w-4 h-4" />
          Go Back
        </Button>
        <Button
          class="w-full sm:w-auto flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-md shadow-primary/15"
          @click="goHome"
        >
          <Home class="w-4 h-4" />
          {{ isAuthenticated ? 'Back to Dashboard' : 'Back to Sign In' }}
        </Button>
      </div>
    </div>
  </div>
</template>
