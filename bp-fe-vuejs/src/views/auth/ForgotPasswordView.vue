<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { toast } from 'vue-sonner'
import { ref } from 'vue'
import { authService } from '@/services/auth.service'

const emailSchema = toTypedSchema(z.object({
  email: z.string().min(1, 'Email wajib diisi').email('Email tidak valid'),
}))

const { handleSubmit, errors, isSubmitting, defineField } = useForm({
  validationSchema: emailSchema,
  initialValues: {
    email: '',
  },
})

const [email] = defineField('email')
const isSubmitted = ref(false)

const onSubmit = handleSubmit(async (values) => {
  try {
    await authService.forgotPassword(values.email)
    isSubmitted.value = true
    toast.success('Reset email has been sent!')
  } catch (error: any) {
    console.error(error)
    const errorMsg = error.response?.data?.message || 'Failed to send reset link.'
    toast.error(errorMsg)
  }
})
</script>

<template>
  <Card class="shadow-lg">
    <CardHeader class="space-y-1 text-center">
      <CardTitle class="text-2xl font-extrabold tracking-tight">Forgot Password</CardTitle>
      <CardDescription>
        Enter your email address to receive a password reset link
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div v-if="isSubmitted" class="text-center py-4 space-y-4">
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-2 text-xl font-semibold">
          📩
        </div>
        <p class="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
          We have sent a password reset link to <strong class="text-slate-900 dark:text-zinc-100">{{ email }}</strong>. Please check your inbox.
        </p>
        <Button class="w-full mt-4 cursor-pointer" @click="isSubmitted = false">
          Resend email
        </Button>
      </div>

      <form v-else @submit="onSubmit" class="space-y-4">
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

        <Button type="submit" class="w-full mt-2 cursor-pointer" :disabled="isSubmitting">
          <span v-if="isSubmitting" class="flex items-center gap-2 justify-center">
            <span class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
            Sending Reset Link...
          </span>
          <span v-else>Send Reset Link</span>
        </Button>
      </form>
    </CardContent>
    <CardFooter class="flex flex-wrap items-center justify-center gap-1 border-t border-slate-200/60 dark:border-zinc-800/60 pt-4 text-sm text-slate-500 dark:text-zinc-400">
      Remember your password?
      <router-link to="/login" class="font-semibold text-primary hover:underline">
        Sign in
      </router-link>
    </CardFooter>
  </Card>
</template>
