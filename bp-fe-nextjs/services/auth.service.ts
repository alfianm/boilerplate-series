import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';
import type {
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponseData,
  MeResponseData,
  RefreshResponseData,
  RegisterPayload,
  RegisterResponseData,
  ResetPasswordPayload,
} from '@/types/auth.types';

export const authService = {
  async login(payload: LoginPayload): Promise<ApiResponse<LoginResponseData>> {
    const { data } = await apiClient.post<ApiResponse<LoginResponseData>>(
      '/auth/login',
      payload,
    );
    return data;
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<RegisterResponseData>> {
    const { data } = await apiClient.post<ApiResponse<RegisterResponseData>>(
      '/auth/register',
      payload,
    );
    return data;
  },

  async logout(): Promise<ApiResponse<null>> {
    const { data } = await apiClient.post<ApiResponse<null>>('/auth/logout');
    return data;
  },

  async getMe(): Promise<ApiResponse<MeResponseData>> {
    const { data } = await apiClient.get<ApiResponse<MeResponseData>>('/auth/me');
    return data;
  },

  async refresh(): Promise<ApiResponse<RefreshResponseData>> {
    const { data } = await apiClient.post<ApiResponse<RefreshResponseData>>('/auth/refresh');
    return data;
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<ApiResponse<null>> {
    const { data } = await apiClient.post<ApiResponse<null>>(
      '/auth/forgot-password',
      payload,
    );
    return data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<ApiResponse<null>> {
    const { data } = await apiClient.post<ApiResponse<null>>(
      '/auth/reset-password',
      payload,
    );
    return data;
  },
};
