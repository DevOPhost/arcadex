const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export function readPagination(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawPage = Number(searchParams.get("page"));
  const rawPageSize = Number(searchParams.get("pageSize"));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize = Number.isInteger(rawPageSize) && rawPageSize > 0
    ? Math.min(rawPageSize, MAX_PAGE_SIZE)
    : DEFAULT_PAGE_SIZE;
  const from = (page - 1) * pageSize;

  return { page, pageSize, from, to: from + pageSize - 1 };
}

export function privateApiHeaders(maxAge = 15) {
  return {
    "Cache-Control": `private, max-age=${maxAge}, stale-while-revalidate=${maxAge * 2}`,
    Vary: "Cookie",
  };
}
