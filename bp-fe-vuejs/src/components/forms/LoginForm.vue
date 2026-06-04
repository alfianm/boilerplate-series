<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { toast } from 'vue-sonner'
import { useAuth } from '@/composables/useAuth'

const loginSchema = toTypedSchema(z.object({
  email: z.string().min(1, 'Email wajib diisi').email('Email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi').min(8, 'Password minimal 8 karakter'),
}))

const { handleSubmit, errors, isSubmitting, defineField } = useForm({
  validationSchema: loginSchema,
  initialValues: {
    email: '',
    password: '',
  },
})

const [email] = defineField('email')
const [password] = defineField('password')

const { loginAndRedirect } = useAuth()

const onSubmit = handleSubmit(async (values) => {
  try {
    await loginAndRedirect(values.email, values.password)
    toast.success('Sign in successful!')
  } catch (error: any) {
    console.error(error)
    const errorMsg = error.response?.data?.message || 'Login failed. Please check your credentials.'
    toast.error(errorMsg)
  }
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-4">
    <div class="space-y-1.5 text-left">
      <Label for="email">Email Address</Label>
      <Input
        id="email"
        v-model="email"
        type="email"
        placeholder="name@example.com"
        :error="!!errors.email"
        autocomplete="email"
      />
      <p v-if="errors.email" class="text-xs font-medium text-destructive mt-1">{{ errors.email }}</p>
    </div>

    <div class="space-y-1.5 text-left">
      <div class="flex items-center justify-between">
        <Label for="password">Password</Label>
        <router-link to="/forgot-password" class="text-xs font-semibold text-primary hover:underline">
          Forgot password?
        </router-link>
      </div>
      <Input
        id="password"
        v-model="password"
        type="password"
        placeholder="••••••••"
        :error="!!errors.password"
        autocomplete="current-password"
      />
      <p v-if="errors.password" class="text-xs font-medium text-destructive mt-1">{{ errors.password }}</p>
    </div>

    <Button type="submit" class="w-full mt-2 cursor-pointer" :disabled="isSubmitting">
      <span v-if="isSubmitting" class="flex items-center gap-2 justify-center">
        <span class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
        Signing In...
      </span>
      <span v-else>Sign In</span>
    </Button>
  </form>
</template>
