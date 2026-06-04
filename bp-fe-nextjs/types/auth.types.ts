export interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  permissions?: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

// Response payloads — sesuai API Contract: data: { user } / data: { accessToken, user }.
export interface LoginResponseData {
  accessToken: string;
  user: User;
}

export interface RegisterResponseData {
  user: User;
}

export interface MeResponseData {
  user: User;
}

export interface UserResponseData {
  user: User;
}

export interface RefreshResponseData {
  accessToken: string;
}
