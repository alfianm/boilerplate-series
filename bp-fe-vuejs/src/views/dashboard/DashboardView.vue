<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useUsersQuery } from '@/composables/useApi'
import { Users, Shield, Server, Activity, ChevronLeft, ChevronRight } from 'lucide-vue-next'

const { user } = useAuth()
const page = ref(1)
const limit = 5

const { data: response, isLoading, isError, error } = useUsersQuery(page, limit)
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <PageHeader
      :title="`Welcome back, ${user?.name || 'User'}!`"
      description="Here is what's happening with your system today. Manage users, monitor APIs, and configure profile parameters."
    />

    <!-- Stats Grid -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <!-- Total Users -->
      <Card class="hover:shadow-md transition-shadow">
        <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Total Users
          </CardTitle>
          <div class="p-1.5 rounded-lg bg-primary/10 text-primary">
            <Users class="w-4 h-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">
            {{ response?.meta?.total ?? '...' }}
          </div>
          <p class="text-xs text-muted-foreground mt-1">
            Registered system users
          </p>
        </CardContent>
      </Card>

      <!-- User Role -->
      <Card class="hover:shadow-md transition-shadow">
        <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Your Role
          </CardTitle>
          <div class="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500">
            <Shield class="w-4 h-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold uppercase tracking-tight text-indigo-500">
            {{ user?.role ?? 'USER' }}
          </div>
          <p class="text-xs text-muted-foreground mt-1">
            Authorized permissions level
          </p>
        </CardContent>
      </Card>

      <!-- API Gateway Health -->
      <Card class="hover:shadow-md transition-shadow">
        <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            API Gateway
          </CardTitle>
          <div class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
            <Server class="w-4 h-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-emerald-500 flex items-center gap-1.5">
            Online
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <p class="text-xs text-muted-foreground mt-1">
            http://localhost:5000/api/v1
          </p>
        </CardContent>
      </Card>

      <!-- System Uptime -->
      <Card class="hover:shadow-md transition-shadow">
        <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            System Status
          </CardTitle>
          <div class="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
            <Activity class="w-4 h-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-amber-500">
            Stable
          </div>
          <p class="text-xs text-muted-foreground mt-1">
            Services active
          </p>
        </CardContent>
      </Card>
    </div>

    <!-- Users Table Section -->
    <Card class="shadow-sm">
      <CardHeader>
        <CardTitle class="text-lg font-bold">User Directory</CardTitle>
        <CardDescription>
          Browse and manage registered users in the boilerplate ecosystem.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <!-- Error State -->
        <div v-if="isError" class="p-6 text-center border border-dashed border-destructive/20 rounded-xl bg-destructive/5 my-4">
          <p class="text-sm font-semibold text-destructive mb-1">Failed to fetch users list</p>
          <p class="text-xs text-muted-foreground mb-4">{{ (error as any)?.message || 'Internal server error occurred.' }}</p>
          <Button variant="outline" size="sm" class="border-destructive/20 text-destructive hover:bg-destructive/10 cursor-pointer" @click="page = 1">
            Retry Connection
          </Button>
        </div>

        <!-- Loading State -->
        <div v-else-if="isLoading" class="space-y-4 py-8">
          <div class="flex items-center justify-center gap-2 text-muted-foreground">
            <span class="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin"></span>
            <span class="text-sm font-medium">Loading directories...</span>
          </div>
        </div>

        <!-- Data List Table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-sm border-collapse">
            <thead>
              <tr class="border-b border-slate-200/80 dark:border-zinc-800/80 text-slate-500 dark:text-zinc-400 font-semibold">
                <th class="py-3.5 px-4">User</th>
                <th class="py-3.5 px-4">Role</th>
                <th class="py-3.5 px-4">Status</th>
                <th class="py-3.5 px-4 hidden sm:table-cell">Joined Date</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200/60 dark:divide-zinc-800/60">
              <tr
                v-for="item in response?.data"
                :key="item.id"
                class="hover:bg-slate-50/50 dark:hover:bg-zinc-900/30 transition-colors group"
              >
                <!-- Name & Email -->
                <td class="py-3.5 px-4">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 flex items-center justify-center font-bold text-xs">
                      {{ item.name ? item.name.charAt(0).toUpperCase() : 'U' }}
                    </div>
                    <div>
                      <p class="font-semibold text-foreground leading-tight">{{ item.name || 'Anonymous User' }}</p>
                      <p class="text-xs text-muted-foreground mt-0.5">{{ item.email }}</p>
                    </div>
                  </div>
                </td>
                
                <!-- Role -->
                <td class="py-3.5 px-4">
                  <span
                    :class="[
                      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider',
                      item.role === 'ADMIN'
                        ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                        : 'bg-slate-500/10 text-slate-500 border border-slate-500/20',
                    ]"
                  >
                    {{ item.role }}
                  </span>
                </td>

                <!-- Status -->
                <td class="py-3.5 px-4">
                  <span
                    :class="[
                      'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-semibold',
                      item.isVerified
                        ? 'text-emerald-500 bg-emerald-500/5'
                        : 'text-amber-500 bg-amber-500/5',
                    ]"
                  >
                    <span :class="['w-1.5 h-1.5 rounded-full', item.isVerified ? 'bg-emerald-500' : 'bg-amber-500']"></span>
                    {{ item.isVerified ? 'Verified' : 'Pending' }}
                  </span>
                </td>

                <!-- Joined -->
                <td class="py-3.5 px-4 text-muted-foreground hidden sm:table-cell text-xs">
                  {{ new Date(item.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) }}
                </td>
              </tr>
              
              <!-- Empty state -->
              <tr v-if="!response?.data?.length">
                <td colspan="4" class="py-8 text-center text-muted-foreground">
                  No registered users found.
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Pagination Controls -->
          <div
            v-if="response?.meta && response.meta.totalPages > 1"
            class="flex items-center justify-between border-t border-slate-200 dark:border-zinc-800 pt-4 mt-4 select-none"
          >
            <span class="text-xs text-slate-500 dark:text-zinc-400">
              Showing page {{ page }} of {{ response.meta.totalPages }}
            </span>
            <div class="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                class="w-8 h-8 rounded-lg cursor-pointer active:scale-95"
                :disabled="page <= 1"
                @click="page--"
              >
                <ChevronLeft class="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                class="w-8 h-8 rounded-lg cursor-pointer active:scale-95"
                :disabled="page >= response.meta.totalPages"
                @click="page++"
              >
                <ChevronRight class="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
