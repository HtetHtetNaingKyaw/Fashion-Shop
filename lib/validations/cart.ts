import z from "zod";

export const addToCartSchema = z.object({
  productVariantId: z.string().min(1, "Please select a size and color"),
  quantity: z.number().int().min(1).max(99),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;

export const updateCartQuantitySchema = z.object({
  productVariantId: z.string().min(1, "Please select a size and color"),
  quantity: z.number().int().min(1).max(99),
});

export type UpdateCartQuantityInput = z.infer<typeof updateCartQuantitySchema>;

export const cartItemSchema = z.object({
  productVariantId: z.string().min(1, "Please select a size and color"),
});

export type CartItemInput = z.infer<typeof cartItemSchema>;
