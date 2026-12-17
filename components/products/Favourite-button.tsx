"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { HeartIcon } from "lucide-react";

import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "../../lib/auth-client";
import { useFavourite } from "../providers/favourite-prodvider";
import { toggleFavouriteActions } from "@/app/actions/favourites";

type FavouriteButtonProps = {
  productId: string;
  className?: string;
};

const FavouriteButton = ({ productId, className }: FavouriteButtonProps) => {
  const router = useRouter();
  const { data: session } = useSession();
  const [isPending, startTransition] = useTransition();
  const { isFavourite, setFavourite } = useFavourite();

  const favourite = isFavourite(productId);

  const handleToggleFavourite = () => {
    if (!session) {
      router.push("/login");
      return;
    }

    const previouslyFavourite = favourite;
    const newFavouriteState = !previouslyFavourite;
    setFavourite(productId, newFavouriteState);

    startTransition(async () => {
      try {
        const res = await toggleFavouriteActions({ productId });

        if (!res.success) {
          setFavourite(productId, previouslyFavourite);
          if (res.error == "unauthenticated") {
            router.push("/login");
            return;
          }
          return;
        }

        const confirmed = res.data?.isFavourite ?? newFavouriteState;
        if (confirmed !== newFavouriteState) {
          setFavourite(productId, confirmed);
        }

        router.refresh();
      } catch (error) {
        setFavourite(productId, previouslyFavourite);
        console.error(error);
      }
    });
  };

  return (
    <Button
      variant="ghost"
      type="button"
      size={"icon"}
      className={cn("rounded-full", className)}
      aria-pressed={favourite}
      aria-busy={isPending}
      onClick={handleToggleFavourite}
    >
      <HeartIcon
        className={cn("h-4 w-4", favourite && "fill-red-500 text-red-500")}
      />
    </Button>
  );
};

export default FavouriteButton;
