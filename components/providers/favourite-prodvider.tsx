"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type FavouriteProviderProps = {
  favouriteIds: Set<string>;
  isFavourite: (productId: string) => boolean;
  setFavourite: (productId: string, isFavourite: boolean) => void;
};

const FavouriteContext = createContext<FavouriteProviderProps | null>({
  favouriteIds: new Set(),
  isFavourite: () => false,
  setFavourite: () => {},
});

export const FavouriteProvider = ({
  initialFavouriteIds,
  children,
}: {
  initialFavouriteIds: string[];
  children: React.ReactNode;
}) => {
  const [favouriteIdsState, setFavouriteIdsState] = useState(
    () => new Set(initialFavouriteIds),
  );

  const isFavourite = useCallback(
    (productId: string) => {
      return favouriteIdsState.has(productId);
    },
    [favouriteIdsState],
  );

  const setFavourite = useCallback(
    (productId: string, isFavourite: boolean) => {
      setFavouriteIdsState((prev) => {
        const newSet = new Set(prev);
        if (isFavourite) {
          newSet.add(productId);
        } else {
          newSet.delete(productId);
        }
        return newSet;
      });
    },
    [],
  );

  const value = useMemo(
    () => ({
      favouriteIds: favouriteIdsState,
      isFavourite,
      setFavourite,
    }),
    [favouriteIdsState, isFavourite, setFavourite],
  );

  return (
    <FavouriteContext.Provider value={value}>
      {children}
    </FavouriteContext.Provider>
  );
};

export const useFavourite = () => {
  const context = useContext(FavouriteContext);
  if (!context) {
    throw new Error("useFavourite must be used within a FavouriteProvider");
  }
  return context;
};
