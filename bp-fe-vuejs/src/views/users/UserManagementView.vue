<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  X,
  UserCheck,
  ShieldAlert
} from 'lucide-vue-next'
import {
  useUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useUpdateUserRoleMutation
} from '@/composables/useApi'
import type { User } from '@/types/auth.types'

// Page state
const page = ref(1)
const limit = ref(8)
const searchQuery = ref('')
const roleFilter = ref('all')

// Dialog / Modal states
const isFormModalOpen = ref(false)
const selectedUser = ref<User | null>(null)

const isDeleteModalOpen = ref(false)
const userToDelete = ref<User | null>(null)

// API Queries & Mutations
const { data: response, isLoading, isError, error, refetch } = useUsersQuery(page, limit)
const createUserMutation = useCreateUserMutation()
const updateUserMutation = useUpdateUserMutation()
const deleteUserMutation = useDeleteUserMutation()
const updateUserRoleMutation = useUpdateUserRoleMutation()

const isMutating = computed(() => {
  return (
    createUserMutation.isPending.value ||
    updateUserMutation.isPending.value ||
    deleteUserMutation.isPending.value ||
    updateUserRoleMutation.isPending.value
  )
})

// Client-side search and filtering
const filteredUsers = computed(() => {
  if (!response.value?.data) return []
  return response.value.data.filter((u) => {
    const nameStr = u.name || ''
    const emailStr = u.email || ''
    const matchesSearch =
      !searchQuery.value ||
      nameStr.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      emailStr.toLowerCase().includes(searchQuery.value.toLowerCase())

    const matchesRole =
      roleFilter.value === 'all' ||
      u.role.toLowerCase() === roleFilter.value.toLowerCase()

    return matchesSearch && matchesRole
  })
})

// Pagination metadata
const totalItems = computed(() => response.value?.meta?.total || 0)
const totalPages = computed(() => Math.ceil(totalItems.value / limit.value) || 1)
const startIndex = computed(() => (page.value - 1) * limit.value + 1)
const endIndex = computed(() => Math.min(page.value * limit.value, totalItems.value))

// Handlers
const handleOpenAddModal = () => {
  selectedUser.value = null
  isFormModalOpen.value = true
}

const handleOpenEditModal = (user: User) => {
  selectedUser.value = user
  isFormModalOpen.value = true
}

const handleCloseFormModal = () => {
  isFormModalOpen.value = false
  selectedUser.value = null
}

const handleOpenDeleteModal = (user: User) => {
  userToDelete.value = user
  isDeleteModalOpen.value = true
}

const handleCloseDeleteModal = () => {
  isDeleteModalOpen.value = false
  userToDelete.value = null
}

const handleFormSubmit = async (formData: any) => {
  try {
    if (selectedUser.value) {
      // 1. Edit user profile details
      await updateUserMutation.mutateAsync({
        id: selectedUser.value.id,
        payload: {
          name: formData.name,
          ...(formData.password ? { password: formData.password } : {}),
        },
      })
      
      // 2. Edit user role if it has been updated
      if (formData.role !== selectedUser.value.role) {
        await updateUserRoleMutation.mutateAsync({
          userId: selectedUser.value.id,
          roleName: formData.role,
        })
      }
      
      toast.success('User credentials updated successfully')
    } else {
      // Create mode
      await createUserMutation.mutateAsync(formData)
      toast.success('New user created successfully')
    }
    handleCloseFormModal()
  } catch (err: any) {
    const msg = err.response?.data?.message || 'Operation failed. Please try again.'
    toast.error(msg)
  }
}

const handleDeleteConfirm = async () => {
  if (!userToDelete.value) return
  try {
    await deleteUserMutation.mutateAsync(userToDelete.value.id)
    toast.success('User deleted successfully')
    handleCloseDeleteModal()
    // Go to previous page if we delete the last item on the page
    if (filteredUsers.value.length === 1 && page.value > 1) {
      page.value--
    }
  } catch (err: any) {
    const msg = err.response?.data?.message || 'Failed to delete user.'
    toast.error(msg)
  }
}

// Generate premium initial avatar with colorful gradients
const getAvatarBg = (email: string) => {
  const hash = email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const colors = [
    'from-blue-500 to-indigo-500 text-white shadow-blue-500/10 dark:shadow-none',
    'from-purple-500 to-pink-500 text-white shadow-purple-500/10 dark:shadow-none',
    'from-emerald-500 to-teal-500 text-white shadow-emerald-500/10 dark:shadow-none',
    'from-amber-500 to-orange-500 text-white shadow-amber-500/10 dark:shadow-none',
    'from-rose-500 to-red-500 text-white shadow-rose-500/10 dark:shadow-none',
    'from-violet-500 to-purple-600 text-white shadow-violet-500/10 dark:shadow-none'
  ]
  return colors[hash % colors.length]
}

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header Section -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-zinc-800">
      <PageHeader
        title="User Management"
        description="Monitor system accounts, add new administrative team members, assign access privileges, and maintain record integrity."
        class="border-b-0 pb-0 mb-0"
      />
      <div class="flex items-center shrink-0">
        <Button
          @click="handleOpenAddModal"
          class="cursor-pointer bg-primary text-primary-foreground font-semibold flex items-center gap-2 shadow-lg shadow-primary/15 transition-all duration-200 active:scale-95 py-2.5 px-4"
        >
          <UserPlus class="w-4.5 h-4.5" />
          Add New User
        </Button>
      </div>
    </div>

    <!-- Toolbar Filters -->
    <div class="flex flex-col md:flex-row gap-4 items-center justify-between">
      <!-- Search Input -->
      <div class="relative w-full md:max-w-sm">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-zinc-500">
          <Search class="w-4 h-4" />
        </div>
        <Input
          type="text"
          v-model="searchQuery"
          placeholder="Search by name or email..."
          class="pl-9 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 focus-visible:ring-primary/20"
        />
      </div>

      <!-- Role Filter -->
      <div class="flex items-center gap-2.5 w-full md:w-auto">
        <span class="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
          <Filter class="w-3.5 h-3.5" />
          Filter Role:
        </span>
        <div class="relative flex-1 md:flex-initial md:w-44">
          <select
            v-model="roleFilter"
            class="w-full flex h-10 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary transition-all duration-200 shadow-sm appearance-none select-none cursor-pointer"
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 dark:text-zinc-500">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Users Table Card -->
    <Card class="overflow-hidden border border-slate-200 dark:border-zinc-800 shadow-sm">
      <CardContent class="p-0">
        <!-- Error State -->
        <div v-if="isError" class="p-12 text-center flex flex-col items-center justify-center space-y-3">
          <div class="p-3 rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert class="w-8 h-8" />
          </div>
          <h3 class="text-lg font-bold text-slate-900 dark:text-zinc-100">Failed to load users</h3>
          <p class="text-sm text-slate-500 dark:text-zinc-400 max-w-sm">
            {{ error?.message || 'An error occurred while fetching user accounts. Please check your connection or reload.' }}
          </p>
          <Button @click="refetch" variant="outline" class="mt-2 cursor-pointer">
            Try Again
          </Button>
        </div>

        <!-- Skeleton Loading State -->
        <div v-else-if="isLoading" class="divide-y divide-slate-100 dark:divide-zinc-900">
          <div v-for="i in 5" :key="i" class="p-4 flex items-center justify-between animate-pulse">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-slate-200 dark:bg-zinc-800"></div>
              <div class="space-y-1.5">
                <div class="h-4 w-32 bg-slate-200 dark:bg-zinc-800 rounded"></div>
                <div class="h-3.5 w-44 bg-slate-200 dark:bg-zinc-800 rounded"></div>
              </div>
            </div>
            <div class="flex items-center gap-6">
              <div class="h-5 w-16 bg-slate-200 dark:bg-zinc-800 rounded-full"></div>
              <div class="h-4 w-24 bg-slate-200 dark:bg-zinc-800 rounded"></div>
              <div class="flex gap-2">
                <div class="w-8 h-8 bg-slate-200 dark:bg-zinc-800 rounded-lg"></div>
                <div class="w-8 h-8 bg-slate-200 dark:bg-zinc-800 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredUsers.length === 0" class="p-16 text-center flex flex-col items-center justify-center space-y-3">
          <div class="p-4 rounded-full bg-slate-50 dark:bg-zinc-900/50 text-slate-400 dark:text-zinc-500">
            <Users class="w-10 h-10" />
          </div>
          <h3 class="text-base font-bold text-slate-800 dark:text-zinc-100">No users found</h3>
          <p class="text-sm text-slate-500 dark:text-zinc-400 max-w-xs leading-relaxed">
            There are no users registered that match your search query or role filter.
          </p>
          <Button
            v-if="searchQuery || roleFilter !== 'all'"
            @click="searchQuery = ''; roleFilter = 'all'"
            variant="outline"
            class="mt-2 text-xs font-semibold cursor-pointer"
          >
            Clear Filters
          </Button>
        </div>

        <!-- Active Table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-slate-200/80 dark:border-zinc-800/80 text-slate-500 dark:text-zinc-400 font-semibold text-xs uppercase bg-slate-50/50 dark:bg-zinc-950/20 select-none">
                <th class="px-6 py-4">User Details</th>
                <th class="px-6 py-4">Role</th>
                <th class="px-6 py-4">Joined Date</th>
                <th class="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200/60 dark:divide-zinc-800/60">
              <tr
                v-for="item in filteredUsers"
                :key="item.id"
                class="hover:bg-slate-50/50 dark:hover:bg-zinc-900/30 transition-colors group"
              >
                <!-- Avatar & Details -->
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div
                      :class="[
                        'w-10 h-10 rounded-xl bg-gradient-to-tr flex items-center justify-center font-bold text-xs shadow-sm border border-slate-200/30 select-none',
                        getAvatarBg(item.email)
                      ]"
                    >
                      {{ getInitials(item.name || '') }}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
                        {{ item.name }}
                      </p>
                      <p class="text-xs text-slate-500 dark:text-zinc-400">{{ item.email }}</p>
                    </div>
                  </div>
                </td>

                <!-- Role Badge -->
                <td class="px-6 py-4">
                  <span
                    v-if="item.role?.toUpperCase() === 'ADMIN'"
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200/20"
                  >
                    <span class="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                    Admin
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-slate-200/20 dark:border-zinc-700/30"
                  >
                    <span class="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                    User
                  </span>
                </td>

                <!-- Date -->
                <td class="px-6 py-4 text-sm text-slate-500 dark:text-zinc-400">
                  {{ formatDate(item.createdAt) }}
                </td>

                <!-- Action buttons -->
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      @click="handleOpenEditModal(item)"
                      class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-50 transition-colors cursor-pointer"
                      title="Edit User"
                    >
                      <Edit2 class="w-4 h-4" />
                    </button>
                    <button
                      @click="handleOpenDeleteModal(item)"
                      class="p-1.5 rounded-lg hover:bg-destructive/5 dark:hover:bg-destructive/10 text-slate-400 dark:text-zinc-500 hover:text-destructive transition-colors cursor-pointer"
                      title="Delete User"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <!-- Pagination controls -->
    <div
      v-if="!isLoading && !isError && filteredUsers.length > 0"
      class="flex items-center justify-between border-t border-slate-200 dark:border-zinc-800 pt-4 select-none"
    >
      <span class="text-xs text-slate-500 dark:text-zinc-400 font-medium">
        Showing <strong class="text-slate-800 dark:text-zinc-300">{{ startIndex }}</strong> to
        <strong class="text-slate-800 dark:text-zinc-300">{{ endIndex }}</strong> of
        <strong class="text-slate-800 dark:text-zinc-300">{{ totalItems }}</strong> users
      </span>

      <div class="flex items-center gap-1.5">
        <Button
          variant="outline"
          class="h-8.5 px-3 py-1 cursor-pointer flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-zinc-900"
          :disabled="page === 1"
          @click="page--"
        >
          <ChevronLeft class="w-4 h-4" />
          Previous
        </Button>
        <div class="hidden sm:flex items-center gap-1">
          <Button
            v-for="p in totalPages"
            :key="p"
            variant="outline"
            :class="[
              'h-8.5 w-8.5 p-0 cursor-pointer text-xs font-semibold transition-all duration-200',
              page === p
                ? 'bg-primary border-primary text-primary-foreground hover:bg-primary/95'
                : 'hover:bg-slate-50 dark:hover:bg-zinc-900 text-slate-700 dark:text-zinc-300'
            ]"
            @click="page = p"
          >
            {{ p }}
          </Button>
        </div>
        <Button
          variant="outline"
          class="h-8.5 px-3 py-1 cursor-pointer flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-zinc-900"
          :disabled="page === totalPages"
          @click="page++"
        >
          Next
          <ChevronRight class="w-4 h-4" />
        </Button>
      </div>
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
            <UserCheck class="w-5 h-5" />
            <h3 class="font-bold text-lg text-slate-900 dark:text-zinc-50">
              {{ selectedUser ? 'Edit User Credentials' : 'Create New Account' }}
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
          <UserForm
            :user="selectedUser"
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
            <h3 class="text-lg font-bold text-slate-900 dark:text-zinc-50">Confirm Delete Account</h3>
            <p class="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
              Are you sure you want to permanently delete the account for
              <strong class="text-slate-900 dark:text-zinc-200">{{ userToDelete?.name }}</strong>?
              This action cannot be undone and will strip all active privileges.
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
