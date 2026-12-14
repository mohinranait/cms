export interface ApiResponse<T> {
  data: T;
  status?: boolean | number;
  message?: string;
  error?: boolean;
}

export interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

export interface PaginationLinks {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  links: PaginationLink[];
  path: string;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  links: PaginationLinks;
  meta: PaginationMeta;
}

export interface LocalePayload {
  locale?: string;
}

/** Error shape returned by RTK Query's `unwrap()` and by the API */
export interface ApiError {
  status?: number | string;
  message?: string;
  data?: {
    message?: string;
    status?: boolean;
  };
}

/** Next.js 15+ route params and search params are Promises */
export type SearchParams = Record<string, string | string[] | undefined>;

export interface LocaleParams {
  locale: string;
}

export interface RouteProps<P = LocaleParams> {
  params: Promise<P>;
  searchParams: Promise<SearchParams>;
}

export type ParamsProps<P = LocaleParams> = Pick<RouteProps<P>, "params">;

export type SearchParamsProps = Pick<RouteProps, "searchParams">;
