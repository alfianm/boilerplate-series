export interface User {
  id: string
  name: string | null
  email: string
  role: string // Changed to string to support dynamic roles from DB
  isVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface LoginResponseData {
  accessToken: string
  user: User
}

export interface RefreshResponseData {
  accessToken: string
}
