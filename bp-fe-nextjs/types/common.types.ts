export interface ListQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
}

export type Nullable<T> = T | null;
