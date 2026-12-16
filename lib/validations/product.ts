import { z } from "zod";

export const productQuerySchema = z.object({
  category: z.enum(["MEN", "WOMEN", "TEENS", "CHILD", "KIDS"]).optional(),
  cursor: z.string().optional(),
  limit: z.number().min(1).max(24).default(12),
});

export type ProductQuery = z.infer<typeof productQuerySchema>;
