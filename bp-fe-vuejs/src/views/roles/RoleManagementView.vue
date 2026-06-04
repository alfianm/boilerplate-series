<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import {
  Shield,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  X,
  ShieldCheck,
  ShieldAlert,
  Fingerprint
} from 'lucide-vue-next'
import {
  useRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation
} from '@/composables/useApi'
import RoleForm from '@/components/forms/RoleForm.vue'
import type { Role } from '@/services/roles.service'

// Dialog states
const isFormModalOpen = ref(false)
const selectedRole = ref<Role | null>(null)

const isDeleteModalOpen = ref(false)
const roleToDelete = ref<Role | null>(null)

// API Queries & Mutations
const { data: response, isLoading, isError, error, refetch } = useRolesQuery()
const createRoleMutation = useCreateRoleMutation()
const updateRoleMutation = useUpdateRoleMutation()
const deleteRoleMutation = useDeleteRoleMutation()

const isMutating = computed(() => {
  return (
    createRoleMutation.isPending.value ||
    updateRoleMutation.isPending.value ||
    deleteRoleMutation.isPending.value
  )
})

// Handlers
const handleOpenAddModal = () => {
  selectedRole.value = null
  isFormModalOpen.value = true
}

const handleOpenEditModal = (role: Role) => {
  selectedRole.value = role
  isFormModalOpen.value = true
}

const handleCloseFormModal = () => {
  isFormModalOpen.value = false
  selectedRole.value = null
}

const handleOpenDeleteModal = (role: Role) => {
  roleToDelete.value = role
  isDeleteModalOpen.value = true
}

const handleCloseDeleteModal = () => {
  isDeleteModalOpen.value = false
  roleToDelete.value = null
}

const handleFormSubmit = async (formData: any) => {
  try {
    if (selectedRole.value) {
      // Edit mode
      await updateRoleMutation.mutateAsync({
        id: selectedRole.value.id,
        payload: formData,
      })
      toast.success('Role updated successfully')
    } else {
      // Create mode
      await createRoleMutation.mutateAsync(formData)
      toast.success('New role created successfully')
    }
    handleCloseFormModal()
  } catch (err: any) {
    const msg = err.response?.data?.message || 'Operation failed. Please try again.'
    toast.error(msg)
  }
}

const handleDeleteConfirm = async () => {
  if (!roleToDelete.value) return
  try {
    await deleteRoleMutation.mutateAsync(roleToDelete.value.id)
    toast.success('Role deleted successfully')
    handleCloseDeleteModal()
  } catch (err: any) {
    const msg = err.response?.data?.message || 'Failed to delete role.'
    toast.error(msg)
  }
}

// Generate premium permission specific chip styles
const getPermissionStyle = (perm: string) => {
  if (perm.includes('write') || perm.includes('manage')) {
    return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/20 dark:border-amber-900/30'
  }
  if (perm.includes('delete')) {
    return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200/20 dark:border-rose-900/30'
  }
  return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200/20 dark:border-blue-900/30'
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header Section -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-zinc-800">
      <PageHeader
        title="Roles & Permissions"
        description="Establish granular user privileges, define system-wide administrative roles, customize permissions, and secure endpoint layers."
        class="border-b-0 pb-0 mb-0"
      />
      <div class="flex items-center shrink-0">
        <Button
          @click="handleOpenAddModal"
          class="cursor-pointer bg-primary text-primary-foreground font-semibold flex items-center gap-2 shadow-lg shadow-primary/15 transition-all duration-200 active:scale-95 py-2.5 px-4"
        >
          <Plus class="w-4.5 h-4.5" />
          Add New Role
        </Button>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="isError" class="p-12 text-center flex flex-col items-center justify-center space-y-3 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-sm">
      <div class="p-3 rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert class="w-8 h-8" />
      </div>
      <h3 class="text-lg font-bold text-slate-900 dark:text-zinc-100">Failed to load roles</h3>
      <p class="text-sm text-slate-500 dark:text-zinc-400 max-w-sm">
        {{ error?.message || 'An error occurred while fetching role permissions database. Please check connection or reload.' }}
      </p>
      <Button @click="refetch" variant="outline" class="mt-2 cursor-pointer">
        Try Again
      </Button>
    </div>

    <!-- Skeleton Loading State -->
    <div v-else-if="isLoading" class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card v-for="i in 3" :key="i" class="h-64 border border-slate-200 dark:border-zinc-800 animate-pulse flex flex-col justify-between">
        <CardHeader class="space-y-2">
          <div class="h-5 w-24 bg-slate-200 dark:bg-zinc-800 rounded"></div>
          <div class="h-4 w-48 bg-slate-200 dark:bg-zinc-800 rounded"></div>
        </CardHeader>
        <CardContent class="space-y-2">
          <div class="flex gap-2">
            <div class="h-6 w-16 bg-slate-200 dark:bg-zinc-800 rounded-full"></div>
            <div class="h-6 w-20 bg-slate-200 dark:bg-zinc-800 rounded-full"></div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Active Roles Grid -->
    <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card
        v-for="role in response?.data"
        :key="role.id"
        class="group hover:shadow-md border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between relative overflow-hidden transition-all duration-300"
      >
        <!-- Background absolute decorative icon -->
        <div class="absolute -top-3 -right-3 w-16 h-16 opacity-3 dark:opacity-[0.02] text-slate-900 dark:text-white select-none pointer-events-none group-hover:scale-110 transition-transform duration-300">
          <Shield class="w-full h-full" />
        </div>

        <CardHeader class="pb-3 text-left">
          <div class="flex items-start justify-between gap-3">
            <div>
              <CardTitle class="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-50 capitalize">
                {{ role.name }}
              </CardTitle>
              <CardDescription class="mt-1.5 text-xs text-slate-500 dark:text-zinc-400 font-normal leading-relaxed">
                {{ role.description || 'No description provided.' }}
              </CardDescription>
            </div>
            
            <!-- Quick Actions -->
            <!-- Don't allow deleting basic default Admin role to prevent locking system -->
            <div class="flex gap-1">
              <button
                @click="handleOpenEditModal(role)"
                class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-900 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                title="Edit Role"
              >
                <Edit2 class="w-3.5 h-3.5" />
              </button>
              <button
                v-if="role.name.toLowerCase() !== 'admin' && role.name.toLowerCase() !== 'user'"
                @click="handleOpenDeleteModal(role)"
                class="p-1 rounded-lg hover:bg-destructive/5 dark:hover:bg-destructive/10 text-slate-400 hover:text-destructive transition-colors cursor-pointer"
                title="Delete Role"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </CardHeader>

        <!-- Permissions Chips -->
        <CardContent class="py-3 flex-1 text-left">
          <div class="space-y-2">
            <span class="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
              Granted Permissions ({{ role.permissions.length }}):
            </span>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="perm in role.permissions"
                :key="perm"
                :class="[
                  'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border font-mono tracking-tight capitalize',
                  getPermissionStyle(perm)
                ]"
              >
                {{ perm }}
              </span>
              <span
                v-if="role.permissions.length === 0"
                class="text-xs text-slate-400 dark:text-zinc-500 italic font-normal"
              >
                No permissions granted.
              </span>
            </div>
          </div>
        </CardContent>

        <!-- Card Footer status -->
        <CardFooter class="pt-3 pb-4 border-t border-slate-100 dark:border-zinc-900 text-slate-400 dark:text-zinc-500 flex items-center justify-between text-[10px] font-medium">
          <span class="flex items-center gap-1">
            <Fingerprint class="w-3 h-3 text-slate-400 dark:text-zinc-500" />
            RBAC Protected
          </span>
          <span>
            ID: {{ role.id.slice(0, 8) }}...
          </span>
        </CardFooter>
      </Card>
    </div>

    <!-- Modals & Overlay Backdrops -->

    <!-- Add/Edit Form Modal -->
    <div
      v-if="isFormModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm select-none"
    >
      <div class="w-full max-w-lg bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <!-- Modal Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-200/60 dark:border-zinc-800/60">
          <div class="flex items-center gap-2 text-primary">
            <ShieldCheck class="w-5 h-5" />
            <h3 class="font-bold text-lg text-slate-900 dark:text-zinc-50">
              {{ selectedRole ? 'Edit System Role' : 'Create Custom Privilege Role' }}
            </h3>
          </div>
          <button
            @click="handleCloseFormModal"
            class="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-slate-800 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-6">
          <RoleForm
            :role="selectedRole"
            :is-submitting="isMutating"
            @submit="handleFormSubmit"
            @cancel="handleCloseFormModal"
          />
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="isDeleteModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm select-none"
    >
      <div class="w-full max-w-md bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div class="p-6 text-center space-y-4">
          <div class="mx-auto w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
            <AlertTriangle class="w-6 h-6" />
          </div>
          
          <div class="space-y-2">
            <h3 class="text-lg font-bold text-slate-900 dark:text-zinc-50">Delete Privilege Role</h3>
            <p class="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
              Are you sure you want to permanently delete the custom role
              <strong class="text-slate-900 dark:text-zinc-200">{{ roleToDelete?.name }}</strong>?
              Users assigned to this role will lose their custom mapped permissions.
            </p>
          </div>

          <div class="flex items-center justify-center gap-3 pt-2">
            <Button
              variant="outline"
              class="cursor-pointer"
              @click="handleCloseDeleteModal"
              :disabled="isMutating"
            >
              Cancel
            </Button>
            <Button
              class="cursor-pointer bg-destructive hover:bg-destructive/90 text-white min-w-[100px]"
              @click="handleDeleteConfirm"
              :disabled="isMutating"
            >
              <span v-if="isMutating" class="flex items-center gap-1.5 justify-center">
                <span class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                Deleting...
              </span>
              <span v-else>Confirm Delete</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
