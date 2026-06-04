<script setup lang="ts">
import { computed } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useSystemPermissionsQuery } from '@/composables/useApi'
import type { Role } from '@/services/roles.service'

const props = defineProps<{
  role?: Role | null
  isSubmitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'submit', values: { name: string; description?: string; permissions: string[] }): void
  (e: 'cancel'): void
}>()

const isEdit = computed(() => !!props.role)

// Fetch system permissions to list checkboxes dynamically
const { data: systemPermissions, isLoading } = useSystemPermissionsQuery()

// Skema Validasi Zod
const schema = toTypedSchema(
  z.object({
    name: z.string().min(3, 'Role name must be at least 3 characters'),
    description: z.string().optional(),
    permissions: z.array(z.string()).min(1, 'Please select at least one permission'),
  })
)

const { handleSubmit, errors, defineField } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.role?.name || '',
    description: props.role?.description || '',
    permissions: props.role?.permissions || [],
  },
})

const [name] = defineField('name')
const [description] = defineField('description')
const [permissions] = defineField('permissions')

const onSubmit = handleSubmit((values) => {
  emit('submit', {
    name: values.name,
    description: values.description || undefined,
    permissions: values.permissions,
  })
})

const togglePermission = (perm: string) => {
  const current = [...(permissions.value || [])]
  const idx = current.indexOf(perm)
  if (idx > -1) {
    current.splice(idx, 1)
  } else {
    current.push(perm)
  }
  permissions.value = current
}
</script>

<template>
  <form @submit="onSubmit" class="space-y-5">
    <!-- Role Name -->
    <div class="space-y-1.5 text-left">
      <Label for="name" class="text-slate-700 dark:text-zinc-300">Role Name</Label>
      <Input
        id="name"
        v-model="name"
        type="text"
        placeholder="e.g. Supervisor, Manager"
        :error="!!errors.name"
      />
      <p v-if="errors.name" class="text-xs font-medium text-destructive mt-1">{{ errors.name }}</p>
    </div>

    <!-- Description -->
    <div class="space-y-1.5 text-left">
      <Label for="description" class="text-slate-700 dark:text-zinc-300">Description</Label>
      <Input
        id="description"
        v-model="description"
        type="text"
        placeholder="Brief role responsibilities..."
        :error="!!errors.description"
      />
      <p v-if="errors.description" class="text-xs font-medium text-destructive mt-1">{{ errors.description }}</p>
    </div>

    <!-- Permissions List Checkboxes -->
    <div class="space-y-2 text-left">
      <Label class="text-slate-700 dark:text-zinc-300">Assign Permissions</Label>
      
      <div v-if="isLoading" class="p-4 rounded-lg bg-slate-50 dark:bg-zinc-900/50 flex items-center justify-center">
        <span class="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin mr-2"></span>
        <span class="text-xs text-slate-500">Loading system permissions...</span>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-950/20 max-h-64 overflow-y-auto">
        <div
          v-for="perm in systemPermissions?.data"
          :key="perm.id"
          @click="togglePermission(perm.name)"
          :class="[
            'flex items-start gap-3.5 p-3 rounded-xl border transition-all duration-200 cursor-pointer select-none',
            permissions?.includes(perm.name)
              ? 'bg-primary/5 border-primary/30 text-primary dark:border-primary/20 shadow-sm shadow-primary/5'
              : 'border-slate-100 dark:border-zinc-900 bg-white dark:bg-zinc-900/50 hover:bg-slate-50 dark:hover:bg-zinc-900 text-slate-700 dark:text-zinc-300'
          ]"
        >
          <input
            type="checkbox"
            :checked="permissions?.includes(perm.name)"
            class="mt-1.5 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary pointer-events-none shrink-0"
          />
          <div class="space-y-1 text-left">
            <p class="text-xs font-mono font-bold leading-none tracking-tight">{{ perm.name }}</p>
            <p v-if="perm.description" class="text-[10px] text-slate-500 dark:text-zinc-400 font-normal leading-relaxed">
              {{ perm.description }}
            </p>
          </div>
        </div>
      </div>
      <p v-if="errors.permissions" class="text-xs font-medium text-destructive mt-1">{{ errors.permissions }}</p>
    </div>

    <!-- Buttons -->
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
        :disabled="props.isSubmitting || isLoading"
      >
        <span v-if="props.isSubmitting" class="flex items-center gap-1.5 justify-center">
          <span class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
          Saving...
        </span>
        <span v-else>{{ isEdit ? 'Save Changes' : 'Create Role' }}</span>
      </Button>
    </div>
  </form>
</template>
