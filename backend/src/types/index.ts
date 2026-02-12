// Auth request types
export interface RegisterBody {
  email: string;
  password: string;
  name?: string;
  phone?: string;
  username?: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface RefreshTokenBody {
  refreshToken: string;
}

export interface ForgotPasswordBody {
  email: string;
}

export interface ResetPasswordBody {
  token: string;
  password: string;
}

export interface VerifyEmailBody {
  token: string;
}

export interface ChangePasswordBody {
  currentPassword: string;
  newPassword: string;
}

// Auth response types
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;  // Using string instead of UserRole enum
    emailVerified: boolean;
  };
}

// JWT payload
export interface JwtPayload {
  userId: string;
  email: string;
  role: string;  // Using string instead of UserRole enum
  iat?: number;
  exp?: number;
}

// Generic API response
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}