<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

defineProps<{
  title: string
  description?: string
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div :class="cn('flex flex-col gap-1 pb-5 border-b border-slate-200 dark:border-zinc-800 mb-6', $props.class)">
    <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 sm:text-3xl">
      {{ title }}
    </h2>
    <p v-if="description" class="text-sm text-slate-500 dark:text-zinc-400 sm:text-base max-w-2xl leading-relaxed">
      {{ description }}
    </p>
  </div>
</template>
