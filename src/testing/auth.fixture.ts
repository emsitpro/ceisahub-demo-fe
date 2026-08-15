import type { ApiResponse, AuthResponse } from '@core/auth/auth.models';

export const AUTH: AuthResponse = {
  id: 1,
  email: 'test@test',
  username: 'test',
  firstName: 'test',
  lastName: 'test',
  role: 'superadmin',
  forcePasswordReset: false,
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  refreshTokenExpiry: '2026-12-31T00:00:00Z',
};

export function authWith(overrides: Partial<AuthResponse>): AuthResponse {
  return { ...AUTH, ...overrides };
}

export function envelope(data: AuthResponse): ApiResponse<AuthResponse> {
  return { success: true, data, message: null, traceId: null };
}
