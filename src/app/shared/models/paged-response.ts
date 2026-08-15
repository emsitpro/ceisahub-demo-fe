export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface PaginationLinks {
  self: string;
  first: string;
  prev: string | null;
  next: string | null;
  last: string;
}

export interface PagedResponse<T> {
  meta: PaginationMeta;
  links: PaginationLinks;
  data: T[];
}
