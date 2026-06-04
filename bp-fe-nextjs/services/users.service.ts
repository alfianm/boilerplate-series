import { apiClient } from '@/lib/api-client';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';
import type { User, UserResponseData } from '@/types/auth.types';
import type { ListQuery } from '@/types/common.types';

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: 'ADMIN' | 'USER';
  isVerified?: boolean;
}

export const usersService = {
  async getUsers(query: ListQuery = {}): Promise<PaginatedResponse<User>> {
    const { data } = await apiClient.get<PaginatedResponse<User>>('/users', {
      params: query,
    });
    return data;
  },

  async getUserById(id: string): Promise<ApiResponse<UserResponseData>> {
    const { data } = await apiClient.get<ApiResponse<UserResponseData>>(`/users/${id}`);
    return data;
  },

  async updateUser(id: string, payload: UpdateUserPayload): Promise<ApiResponse<UserResponseData>> {
    const { data } = await apiClient.patch<ApiResponse<UserResponseData>>(
      `/users/${id}`,
      payload,
    );
    return data;
  },

  async deleteUser(id: string): Promise<ApiResponse<null>> {
    const { data } = await apiClient.delete<ApiResponse<null>>(`/users/${id}`);
    return data;
  },
};
