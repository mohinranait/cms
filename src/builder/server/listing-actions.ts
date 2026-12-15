"use server";

import { z } from "zod";
import { productListing } from "./ams";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).max(500),
  perPage: z.coerce.number().int().min(4).max(60).default(24),
  sort: z.string().regex(/^[a-z_]{0,20}$/).optional(),
  keyword: z.string().max(100).optional(),
  categoryId: z.string().regex(/^[\w-]{0,40}$/).optional(),
  brandIds: z.string().regex(/^[\w,-]{0,200}$/).optional(),
  minPrice: z.string().regex(/^\d{0,9}$/).optional(),
  maxPrice: z.string().regex(/^\d{0,9}$/).optional(),
});

/** Next page of a product listing (infinite scroll / load more). */
export async function loadMoreProductsAction(input: Record<string, string>) {
  const q = querySchema.safeParse(input);
  if (!q.success) return { products: [], page: 1, lastPage: 1, total: 0 };
  return productListing(q.data);
}
