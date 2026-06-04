import apiClient from '@/lib/api-client'
import type { ApiResponse } from '@/types/api.types'

export interface Role {
  id: string
  name: string
  description: string | null
  permissions: string[]
  createdAt: string
  updatedAt: string
}

export interface SystemPermission {
  id: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}

export const rolesService = {
  async getRoles(): Promise<ApiResponse<Role[]>> {
    const response = await apiClient.get<ApiResponse<Role[]>>('/roles')
    return response.data
  },

  async getSystemPermissions(): Promise<ApiResponse<SystemPermission[]>> {
    const response = await apiClient.get<ApiResponse<SystemPermission[]>>('/roles/permissions')
    return response.data
  },

  async createRole(payload: { name: string; description?: string; permissions: string[] }): Promise<Role> {
    const response = await apiClient.post<ApiResponse<Role>>('/roles', payload)
    return response.data.data
  },

  async updateRole(id: string, payload: { name?: string; description?: string; permissions?: string[] }): Promise<Role> {
    const response = await apiClient.patch<ApiResponse<Role>>(`/roles/${id}`, payload)
    return response.data.data
  },

  async deleteRole(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<object>>(`/roles/${id}`)
  },

  async updateUserRole(userId: string, roleName: string): Promise<void> {
    await apiClient.patch<ApiResponse<object>>(`/roles/users/${userId}`, { role: roleName })
  },
}
