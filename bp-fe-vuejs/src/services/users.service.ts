import apiClient from '@/lib/api-client'
import type { ApiResponse } from '@/types/api.types'
import type { User } from '@/types/auth.types'

export const usersService = {
  async getUsers(page = 1, limit = 10): Promise<ApiResponse<User[]>> {
    const response = await apiClient.get<ApiResponse<User[]>>('/users', {
      params: { page, limit },
    })
    return response.data
  },

  async getUserById(id: string): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>(`/users/${id}`)
    return response.data.data
  },

  async updateUser(id: string, payload: Partial<Pick<User, 'name' | 'email' | 'role'>>): Promise<User> {
    const response = await apiClient.patch<ApiResponse<User>>(`/users/${id}`, payload)
    return response.data.data
  },

  async createUser(payload: Omit<User, 'id' | 'createdAt' | 'updatedAt'> & { password?: string }): Promise<User> {
    const response = await apiClient.post<ApiResponse<User>>('/users', payload)
    return response.data.data
  },

  async deleteUser(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<object>>(`/users/${id}`)
  },
}
