"use server";

import z from "zod";
import { db } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import {
  addToCartSchema,
  cartItemSchema,
  updateCartQuantitySchema,
} from "@/lib/validations/cart";
import { revalidatePath } from "next/cache";
import { revalidateUserCart } from "@/lib/cache-tags";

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
    const result = await db.transaction(async (tx) => {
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

      return { success: true };
    });

    if (!result.success) {
      return result;
    }

    revalidatePath("/cart", "layout");
    revalidateUserCart(session.user.id, true);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: "Failed to add to cart",
    };
  }
};

export const UpdateCartItemQuantityAction = async (input: unknown) => {
  const session = await getSession();

  if (!session) {
    return {
      success: false,
      error: "unauthenticated",
    };
  }

  const parsed = updateCartQuantitySchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      FieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { productVariantId, quantity } = parsed.data;

  try {
    const result = await db.transaction(async (tx) => {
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

      if (Number(variant.stock) < quantity) {
        return {
          success: false,
          error: "Not enough stock available",
        };
      }

      const existingCartItem = await tx.orm.public.CartItem.where({
        userId: session.user.id,
        productVariantId,
      })
        .select("quantity")
        .first();

      if (!existingCartItem) {
        return {
          success: false,
          error: "Cart item not found",
        };
      }

      const delta = quantity - existingCartItem.quantity;

      if (delta === 0) {
        return { success: true };
      }

      const updatePlan = tx.sql.public.cart_item
        .update((fields, fns) => ({
          quantity: fns.raw`${fields.quantity} + ${delta}`.returns(
            "pg/int4@1",
          ),
        }))
        .where((fields, fns) =>
          fns.and(
            fns.eq(fields.userId, session.user.id),
            fns.eq(fields.productVariantId, productVariantId),
          ),
        )
        .build();

      const { affectedRows } = await tx.execute(updatePlan);

      if (affectedRows === 0) {
        return {
          success: false,
          error: "Cart item not found",
        };
      }

      return { success: true };
    });

    if (!result.success) {
      return result;
    }

    revalidateUserCart(session.user.id, true);
    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: "Failed to update cart item",
    };
  }
};

export const RemoveCartItemAction = async (input: unknown) => {
  const session = await getSession();

  if (!session) {
    return {
      success: false,
      error: "unauthenticated",
    };
  }

  const parsed = cartItemSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      FieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { productVariantId } = parsed.data;

  try {
    const deleted = await db.orm.public.CartItem.where({
      userId: session.user.id,
      productVariantId,
    }).delete();

    if (!deleted) {
      return {
        success: false,
        error: "Cart item not found",
      };
    }

    revalidateUserCart(session.user.id, true);
    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: "Failed to remove cart item",
    };
  }
};
