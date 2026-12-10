import { z } from "zod";

// A valid UUID in the URL, e.g. /jobs/:id
export const IdParamSchema = z.object({
  id: z.uuid(),
});

// One page of results: your Day 2 Paginated<T>, now for real
export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
}
