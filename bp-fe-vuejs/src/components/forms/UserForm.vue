<script setup lang="ts">
import { computed } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useRolesQuery } from '@/composables/useApi'
import type { User } from '@/types/auth.types'

const props = defineProps<{
  user?: User | null
  isSubmitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'submit', values: any): void
  (e: 'cancel'): void
}>()

const isEdit = computed(() => !!props.user)

// Fetch dynamic roles list from backend database
const { data: rolesRes, isLoading: isLoadingRoles } = useRolesQuery()

// Dynamic Zod Validation Schema
const schema = computed(() => {
  return toTypedSchema(
    z.object({
      name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must not exceed 50 characters'),
      email: z.string().min(1, 'Email is required').email('Invalid email address'),
      role: z.string().min(1, 'Role is required'),
      password: isEdit.value
        ? z.string().optional().refine((val) => !val || val.length >= 8, {
            message: 'Password must be at least 8 characters if provided',
          })
        : z.string().min(1, 'Password is required').min(8, 'Password must be at least 8 characters'),
    })
  )
})

const { handleSubmit, errors, defineField } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.user?.name || '',
    email: props.user?.email || '',
    role: props.user?.role || 'USER',
    password: '',
  },
})

const [name] = defineField('name')
const [email] = defineField('email')
const [role] = defineField('role')
const [password] = defineField('password')

const onSubmit = handleSubmit((values) => {
  const payload: {
    name: string
    email: string
    role: string
    password?: string
  } = {
    name: values.name,
    email: values.email,
    role: values.role, // Exact dynamic role name from DB
  }

  if (values.password) {
    payload.password = values.password
  }

  emit('submit', payload)
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-5">
    <!-- Name Field -->
    <div class="space-y-1.5 text-left">
      <Label for="name" class="text-slate-700 dark:text-zinc-300">Full Name</Label>
      <Input
        id="name"
        v-model="name"
        type="text"
        placeholder="John Doe"
        :error="!!errors.name"
      />
      <p v-if="errors.name" class="text-xs font-medium text-destructive mt-1">{{ errors.name }}</p>
    </div>

    <!-- Email Field -->
    <div class="space-y-1.5 text-left">
      <Label for="email" class="text-slate-700 dark:text-zinc-300">Email Address</Label>
      <Input
        id="email"
        v-model="email"
        type="email"
        placeholder="johndoe@example.com"
        :error="!!errors.email"
        :disabled="isEdit"
      />
      <p v-if="errors.email" class="text-xs font-medium text-destructive mt-1">{{ errors.email }}</p>
    </div>

    <!-- Role Field -->
    <div class="space-y-1.5 text-left">
      <Label for="role" class="text-slate-700 dark:text-zinc-300">Role</Label>
      <div class="relative">
        <select
          id="role"
          v-model="role"
          class="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary transition-all duration-200 shadow-sm appearance-none select-none cursor-pointer"
          :disabled="isLoadingRoles"
        >
          <option v-if="isLoadingRoles" value="" disabled>Loading roles...</option>
          <option
            v-else
            v-for="r in rolesRes?.data"
            :key="r.id"
            :value="r.name"
          >
            {{ r.name }}
          </option>
        </select>
        <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 dark:text-zinc-500">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      <p v-if="errors.role" class="text-xs font-medium text-destructive mt-1">{{ errors.role }}</p>
    </div>

    <!-- Password Field -->
    <div class="space-y-1.5 text-left">
      <Label for="password" class="text-slate-700 dark:text-zinc-300">
        Password <span v-if="isEdit" class="text-xs text-slate-400 dark:text-zinc-500 font-normal">(leave blank to keep unchanged)</span>
      </Label>
      <Input
        id="password"
        v-model="password"
        type="password"
        placeholder="••••••••"
        :error="!!errors.password"
      />
      <p v-if="errors.password" class="text-xs font-medium text-destructive mt-1">{{ errors.password }}</p>
    </div>

    <!-- Action Buttons -->
    <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/60 dark:border-zinc-800/60">
      <Button
        type="button"
        variant="outline"
        class="cursor-pointer"
        @click="emit('cancel')"
        :disabled="props.isSubmitting"
      >
        Cancel
      </Button>
      <Button
        type="submit"
        class="cursor-pointer bg-primary text-primary-foreground min-w-[100px]"
        :disabled="props.isSubmitting"
      >
        <span v-if="props.isSubmitting" class="flex items-center gap-1.5 justify-center">
          <span class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
          Saving...
        </span>
        <span v-else>{{ isEdit ? 'Save Changes' : 'Create User' }}</span>
      </Button>
    </div>
  </form>
</template>
