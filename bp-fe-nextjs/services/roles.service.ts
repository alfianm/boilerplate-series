import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';

export interface Permission {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  permissions: string[]; // List of permission names
  createdAt: string;
  updatedAt: string;
}

export interface CreateRolePayload {
  name: string;
  description?: string;
  permissions?: string[];
}

export interface UpdateRolePayload {
  name?: string;
  description?: string;
  permissions?: string[];
}

export interface AssignRolePayload {
  roleId: string;
}

export const rolesService = {
  async getRoles(): Promise<ApiResponse<Role[]>> {
    const { data } = await apiClient.get<ApiResponse<Role[]>>('/roles');
    return data;
  },

  async getPermissions(): Promise<ApiResponse<Permission[]>> {
    const { data } = await apiClient.get<ApiResponse<Permission[]>>('/roles/permissions');
    return data;
  },

  async createRole(payload: CreateRolePayload): Promise<ApiResponse<Role>> {
    const { data } = await apiClient.post<ApiResponse<Role>>('/roles', payload);
    return data;
  },

  async updateRole(id: string, payload: UpdateRolePayload): Promise<ApiResponse<Role>> {
    const { data } = await apiClient.patch<ApiResponse<Role>>(`/roles/${id}`, payload);
    return data;
  },

  async deleteRole(id: string): Promise<ApiResponse<null>> {
    const { data } = await apiClient.delete<ApiResponse<null>>(`/roles/${id}`);
    return data;
  },

  async assignUserRole(userId: string, roleId: string): Promise<ApiResponse<any>> {
    const { data } = await apiClient.patch<ApiResponse<any>>(`/roles/users/${userId}`, { roleId });
    return data;
  },
};
