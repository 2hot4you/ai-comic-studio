import { apiClient } from './api-client';
import type { User, ApiResponse } from '@ai-comic/shared';

export interface LoginRequest {
  username: string;
  password: string;
  rememberMe?: boolean;
}

interface LoginResponse {
  user: User;
  accessToken: string;
}

export const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<ApiResponse<LoginResponse>>('/auth/login', data),

  logout: () =>
    apiClient.post('/auth/logout'),

  getMe: () =>
    apiClient.get<ApiResponse<User>>('/auth/me'),

  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    apiClient.put('/auth/password', data),
};
