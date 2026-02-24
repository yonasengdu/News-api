export interface PaginationParams {
  page: number;
  size: number;
  skip: number;
}

export function parsePagination(query: {
  page?: string;
  size?: string;
}): PaginationParams {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const size = Math.min(100, Math.max(1, parseInt(query.size || "10", 10) || 10));
  const skip = (page - 1) * size;
  return { page, size, skip };
}
