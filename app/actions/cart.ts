"use server";

import z from "zod";
import { db } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { addToCartSchema } from "@/lib/validations/cart";
import { revalidatePath } from "next/cache";

export const AddToCartAction = async (input: unknown) => {
  const session = await getSession();

  if (!session) {
    return {
      success: false,
      error: "unauthenticated",
    };
  }

  const parsed = addToCartSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      FieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { productVariantId, quantity } = parsed.data;

  try {
    await db.transaction(async (tx) => {
      const variant = await tx.orm.public.ProductVariant.where({
        id: productVariantId,
      })
        .include("product", (p) => p.select("isActive"))
        .first();

      if (!variant || !variant?.product?.isActive) {
        return {
          success: false,
          error: "Product variant not found",
        };
      }

      const existingCartItem = await tx.orm.public.CartItem.where({
        userId: session.user.id,
        productVariantId,
      }).first();

      const totalQuantity = existingCartItem
        ? existingCartItem.quantity + quantity
        : quantity;

      if (Number(variant.stock) < totalQuantity) {
        return {
          success: false,
          error: "Not enough stock available",
        };
      }

      if (existingCartItem) {
        await tx.orm.public.CartItem.where({
          userId: session.user.id,
          productVariantId,
        }).update({ quantity: totalQuantity });
      } else {
        await tx.orm.public.CartItem.create({
          userId: session.user.id,
          productVariantId,
          quantity,
        });
      }
    });

    revalidatePath("/cart", "layout");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: "Failed to add to cart",
    };
  }
};
