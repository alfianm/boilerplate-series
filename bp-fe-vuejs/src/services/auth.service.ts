import apiClient from '@/lib/api-client'
import type { ApiResponse } from '@/types/api.types'
import type { User, LoginResponseData } from '@/types/auth.types'

export const authService = {
  async login(email: string, password: string): Promise<LoginResponseData> {
    const response = await apiClient.post<ApiResponse<LoginResponseData>>('/auth/login', {
      email,
      password,
    })
    return response.data.data
  },

  async register(name: string, email: string, password: string): Promise<User> {
    const response = await apiClient.post<ApiResponse<User>>('/auth/register', {
      name,
      email,
      password,
    })
    return response.data.data
  },

  async logout(): Promise<void> {
    await apiClient.post<ApiResponse<object>>('/auth/logout')
  },

  async getMe(): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>('/auth/me')
    return response.data.data
  },

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post<ApiResponse<object>>('/auth/forgot-password', { email })
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await apiClient.post<ApiResponse<object>>('/auth/reset-password', { token, password })
  },
}
