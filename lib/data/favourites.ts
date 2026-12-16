import { cacheLife, cacheTag } from "next/cache";
import { db } from "../prisma";
import { CACHE_TAGS } from "../cache-tags";

export const getUserFavourites = async (userId: string) => {
  "use cache";

  cacheTag(CACHE_TAGS.favourites(userId));
  cacheLife("minutes");

  const favourites = await db.orm.public.ProductToUser.select("a")
    .where({ b: userId })
    .all();

  return favourites.map((favourite) => favourite.a);
};
