// Turns ?page=2&limit=10 into Prisma's skip/take, and builds the response meta.
export function getPagination({ page, limit }) {
  return { skip: (page - 1) * limit, take: limit };
}

export function buildPageMeta({ page, limit, total }) {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}
