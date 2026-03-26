// ─── API Response Types ─────────────────────────────

export interface ApiResponse<T = unknown> {
  code: string;
  data: T;
  message: string;
}

export interface PaginatedData<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type PaginatedResponse<T> = ApiResponse<PaginatedData<T>>;

export interface ApiError {
  code: string;
  message: string;
  details: unknown | null;
}
