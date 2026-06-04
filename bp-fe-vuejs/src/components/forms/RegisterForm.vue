<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { toast } from 'vue-sonner'
import { useAuth } from '@/composables/useAuth'

const registerSchema = toTypedSchema(
  z.object({
    name: z.string().min(1, 'Nama wajib diisi').min(2, 'Nama minimal 2 karakter'),
    email: z.string().min(1, 'Email wajib diisi').email('Email tidak valid'),
    password: z.string().min(1, 'Password wajib diisi').min(8, 'Password minimal 8 karakter'),
    confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
  }).refine((data) => data.password === data.confirmPassword, {
    message: 'Password tidak cocok',
    path: ['confirmPassword'],
  })
)

const { handleSubmit, errors, isSubmitting, defineField } = useForm({
  validationSchema: registerSchema,
  initialValues: {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  },
})

const [name] = defineField('name')
const [email] = defineField('email')
const [password] = defineField('password')
const [confirmPassword] = defineField('confirmPassword')

const { registerAndRedirect } = useAuth()

const onSubmit = handleSubmit(async (values) => {
  try {
    await registerAndRedirect(values.name, values.email, values.password)
    toast.success('Registration successful! Please sign in.')
  } catch (error: any) {
    console.error(error)
    const errorMsg = error.response?.data?.message || 'Registration failed. Please try again.'
    toast.error(errorMsg)
  }
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-4">
    <div class="space-y-1.5 text-left">
      <Label for="name">Full Name</Label>
      <Input
        id="name"
        v-model="name"
        type="text"
        placeholder="John Doe"
        :error="!!errors.name"
        autocomplete="name"
      />
      <p v-if="errors.name" class="text-xs font-medium text-destructive mt-1">{{ errors.name }}</p>
    </div>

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
      <Label for="password">Password</Label>
      <Input
        id="password"
        v-model="password"
        type="password"
        placeholder="••••••••"
        :error="!!errors.password"
        autocomplete="new-password"
      />
      <p v-if="errors.password" class="text-xs font-medium text-destructive mt-1">{{ errors.password }}</p>
    </div>

    <div class="space-y-1.5 text-left">
      <Label for="confirmPassword">Confirm Password</Label>
      <Input
        id="confirmPassword"
        v-model="confirmPassword"
        type="password"
        placeholder="••••••••"
        :error="!!errors.confirmPassword"
        autocomplete="new-password"
      />
      <p v-if="errors.confirmPassword" class="text-xs font-medium text-destructive mt-1">{{ errors.confirmPassword }}</p>
    </div>

    <Button type="submit" class="w-full mt-2 cursor-pointer" :disabled="isSubmitting">
      <span v-if="isSubmitting" class="flex items-center gap-2 justify-center">
        <span class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
        Creating Account...
      </span>
      <span v-else>Create Account</span>
    </Button>
  </form>
</template>
