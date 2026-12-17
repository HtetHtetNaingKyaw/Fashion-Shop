"use server";

import { db } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { toggleFavouriteSchema } from "@/lib/validations/favourites";

import z from "zod";
import { revalidatePath } from "next/cache";
import { revalidateUserFavourites } from "@/lib/cache-tags";

export const toggleFavouriteActions = async (input: unknown) => {
  const session = await getSession();

  if (!session) {
    return {
      success: false,
      error: "unauthenticated",
    };
  }

  const parsed = toggleFavouriteSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      FieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { productId } = parsed.data;

  try {
    const existingFavourite = await db.orm.public.ProductToUser.where({
      a: productId,
      b: session?.user.id,
    }).first();

    if (existingFavourite) {
      await db.orm.public.ProductToUser.where({
        a: productId,
        b: session.user.id,
      }).delete();

      revalidateUserFavourites(session.user.id, true);
      revalidatePath("/", "layout");
      revalidatePath("/products", "layout");

      return {
        success: true,
        data: {
          isFavourite: false,
        },
      };
    } else {
      await db.orm.public.ProductToUser.create({
        a: productId,
        b: session.user.id,
      });
      revalidateUserFavourites(session.user.id, true);

      revalidatePath("/", "layout");
      revalidatePath("/products", "layout");
      return {
        success: true,
        data: {
          isFavourite: true,
        },
      };
    }
  } catch (error) {
    return {
      success: false,
      error: "Failed to toggle favourite!",
    };
  }
};
