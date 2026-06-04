<script setup lang="ts">
import { Toaster } from 'vue-sonner'
import { useDark } from '@vueuse/core'

// Initialize theme state globally so dark/light mode applies to all layouts/views immediately
useDark()
</script>

<template>
  <Toaster position="top-right" :rich-colors="true" :close-button="true" />
  <router-view />
</template>
