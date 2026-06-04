export interface FieldError {
  field: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  permissions?: string[];
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  permissions?: string[];
}
