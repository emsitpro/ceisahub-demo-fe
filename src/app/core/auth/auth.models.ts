export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  traceId: string | null;
}

export interface AuthResponse {
  id: number;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  role: string;

  forcePasswordReset: boolean;
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiry: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  traceId?: string;
}
