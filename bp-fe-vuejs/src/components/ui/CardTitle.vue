<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <h3
    :class="
      cn('font-semibold text-lg leading-none tracking-tight text-slate-900 dark:text-zinc-50', props.class)
    "
  >
    <slot />
  </h3>
</template>
