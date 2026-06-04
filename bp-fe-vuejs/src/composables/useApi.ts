import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { usersService } from '@/services/users.service'
import { rolesService } from '@/services/roles.service'
import type { User } from '@/types/auth.types'

// Composable for fetching users list with pagination
export function useUsersQuery(page: MaybeRefOrGetter<number> = 1, limit: MaybeRefOrGetter<number> = 10) {
  return useQuery({
    queryKey: ['users', computed(() => ({ page: toValue(page), limit: toValue(limit) }))],
    queryFn: () => usersService.getUsers(toValue(page), toValue(limit)),
  })
}

// Composable for fetching a specific user by ID
export function useUserQuery(id: MaybeRefOrGetter<string>) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => usersService.getUserById(toValue(id)),
    enabled: computed(() => !!toValue(id)),
  })
}

// Composable for updating a user
export function useUpdateUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Pick<User, 'name' | 'email' | 'role'>> }) =>
      usersService.updateUser(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['user', variables.id] })
    },
  })
}

// Composable for deleting a user
export function useDeleteUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => usersService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// Composable for creating a user
export function useCreateUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Omit<User, 'id' | 'createdAt' | 'updatedAt'> & { password?: string }) =>
      usersService.createUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// Composable for fetching roles list
export function useRolesQuery() {
  return useQuery({
    queryKey: ['roles'],
    queryFn: () => rolesService.getRoles(),
  })
}

// Composable for fetching system permissions list
export function useSystemPermissionsQuery() {
  return useQuery({
    queryKey: ['system-permissions'],
    queryFn: () => rolesService.getSystemPermissions(),
  })
}

// Composable for creating a role
export function useCreateRoleMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { name: string; description?: string; permissions: string[] }) =>
      rolesService.createRole(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
    },
  })
}

// Composable for updating a role
export function useUpdateRoleMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { name?: string; description?: string; permissions?: string[] } }) =>
      rolesService.updateRole(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
    },
  })
}

// Composable for deleting a role
export function useDeleteRoleMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => rolesService.deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
    },
  })
}

// Composable for updating a user's role
export function useUpdateUserRoleMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, roleName }: { userId: string; roleName: string }) =>
      rolesService.updateUserRole(userId, roleName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}
