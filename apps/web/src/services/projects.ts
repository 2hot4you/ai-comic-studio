import { apiClient } from './api-client';
import type { Project, ProjectWithStats, ApiResponse, PaginatedData } from '@ai-comic/shared';

export interface CreateProjectDto {
  name: string;
  description?: string;
}

export interface ProjectListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalCharacters: number;
  totalScenes: number;
  totalProps: number;
}

export const projectsApi = {
  getList: (params: ProjectListParams) =>
    apiClient.get<ApiResponse<PaginatedData<ProjectWithStats>>>('/projects', { params }) as unknown as Promise<ApiResponse<PaginatedData<ProjectWithStats>>>,

  getById: (id: string) =>
    apiClient.get<ApiResponse<Project>>(`/projects/${id}`) as unknown as Promise<ApiResponse<Project>>,

  getStats: (id: string) =>
    apiClient.get<ApiResponse<ProjectWithStats>>(`/projects/${id}/stats`) as unknown as Promise<ApiResponse<ProjectWithStats>>,

  create: (dto: CreateProjectDto) =>
    apiClient.post<ApiResponse<Project>>('/projects', dto) as unknown as Promise<ApiResponse<Project>>,

  update: (id: string, dto: Partial<CreateProjectDto>) =>
    apiClient.put<ApiResponse<Project>>(`/projects/${id}`, dto) as unknown as Promise<ApiResponse<Project>>,

  delete: (id: string) =>
    apiClient.delete(`/projects/${id}`),

  getDashboardStats: () =>
    apiClient.get<ApiResponse<DashboardStats>>('/dashboard/stats') as unknown as Promise<ApiResponse<DashboardStats>>,
};
