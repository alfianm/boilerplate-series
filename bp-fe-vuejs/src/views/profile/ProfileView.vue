<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { toast } from 'vue-sonner'
import { useAuth } from '@/composables/useAuth'
import { useAuthStore } from '@/stores/auth.store'
import { useUpdateUserMutation } from '@/composables/useApi'
import { User as UserIcon, Mail, Shield, Calendar } from 'lucide-vue-next'

const { user } = useAuth()
const authStore = useAuthStore()
const updateUserMutation = useUpdateUserMutation()

const profileSchema = toTypedSchema(
  z.object({
    name: z.string().min(1, 'Nama wajib diisi').min(2, 'Nama minimal 2 karakter'),
    email: z.string().min(1, 'Email wajib diisi').email('Email tidak valid'),
  })
)

const { handleSubmit, errors, isSubmitting, defineField, resetForm } = useForm({
  validationSchema: profileSchema,
  initialValues: {
    name: user.value?.name || '',
    email: user.value?.email || '',
  },
})

const [name] = defineField('name')
const [email] = defineField('email')

const onSubmit = handleSubmit(async (values) => {
  if (!user.value?.id) return

  try {
    const updatedUser = await updateUserMutation.mutateAsync({
      id: user.value.id,
      payload: {
        name: values.name,
        email: values.email,
      },
    })
    
    // Update local Pinia user state so that layout navbar/sidebar updates immediately
    authStore.setUser(updatedUser)
    
    // Reset form with new values
    resetForm({
      values: {
        name: updatedUser.name || '',
        email: updatedUser.email || '',
      }
    })
    
    toast.success('Profile updated successfully!')
  } catch (error: any) {
    console.error(error)
    const errorMsg = error.response?.data?.message || 'Failed to update profile.'
    toast.error(errorMsg)
  }
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <PageHeader
      title="Profile Settings"
      description="Update your personal details, email configurations, and monitor authorization ranks."
    />

    <div class="grid gap-6 md:grid-cols-3 items-start">
      <!-- Left side: Summary Card -->
      <Card class="md:col-span-1 shadow-sm">
        <CardContent class="p-6 text-center space-y-4 select-none">
          <!-- Profile Badge -->
          <div class="inline-flex w-20 h-20 rounded-full bg-primary/10 text-primary items-center justify-center border-4 border-primary/5 shadow-sm text-3xl font-extrabold">
            {{ user?.name ? user.name.charAt(0).toUpperCase() : 'U' }}
          </div>
          <div>
            <h3 class="font-bold text-lg text-slate-900 dark:text-zinc-50">{{ user?.name || 'Anonymous User' }}</h3>
            <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{{ user?.email }}</p>
          </div>
          
          <div class="pt-4 border-t border-slate-200/60 dark:border-zinc-800/60 text-left space-y-3.5">
            <div class="flex items-center gap-2.5 text-sm">
              <Shield class="w-4 h-4 text-slate-500 dark:text-zinc-400" />
              <div>
                <p class="text-xs text-slate-500 dark:text-zinc-400 leading-none">Security Rank</p>
                <p class="font-semibold text-slate-900 dark:text-zinc-50 uppercase tracking-tight text-xs mt-1">{{ user?.role ?? 'USER' }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2.5 text-sm">
              <Calendar class="w-4 h-4 text-slate-500 dark:text-zinc-400" />
              <div>
                <p class="text-xs text-slate-500 dark:text-zinc-400 leading-none">Registered Since</p>
                <p class="font-semibold text-slate-900 dark:text-zinc-50 text-xs mt-1">
                  {{ user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '...' }}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Right side: Edit form -->
      <Card class="md:col-span-2 shadow-sm">
        <CardHeader>
          <CardTitle class="text-lg font-bold">Personal Information</CardTitle>
          <CardDescription>
            Modify your user name and account email. Validations are enforced in strict real-time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form @submit="onSubmit" class="space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <!-- Name Input -->
              <div class="space-y-1.5 text-left">
                <Label for="name">Full Name</Label>
                <div class="relative">
                  <Input
                    id="name"
                    v-model="name"
                    type="text"
                    placeholder="John Doe"
                    :error="!!errors.name"
                    class="pl-9"
                  />
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground/60">
                    <UserIcon class="w-4 h-4" />
                  </div>
                </div>
                <p v-if="errors.name" class="text-xs font-medium text-destructive mt-1">{{ errors.name }}</p>
              </div>

              <!-- Email Input -->
              <div class="space-y-1.5 text-left">
                <Label for="email">Email Address</Label>
                <div class="relative">
                  <Input
                    id="email"
                    v-model="email"
                    type="email"
                    placeholder="name@example.com"
                    :error="!!errors.email"
                    class="pl-9"
                  />
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground/60">
                    <Mail class="w-4 h-4" />
                  </div>
                </div>
                <p v-if="errors.email" class="text-xs font-medium text-destructive mt-1">{{ errors.email }}</p>
              </div>
            </div>

            <!-- Submit Button -->
            <div class="flex justify-end pt-4 border-t border-slate-200/60 dark:border-zinc-800/60">
              <Button type="submit" class="cursor-pointer" :disabled="isSubmitting || !authStore.user">
                <span v-if="isSubmitting" class="flex items-center gap-2">
                  <span class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  Saving Changes...
                </span>
                <span v-else>Save Profile Settings</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
