export const CATEGORIES = [
  {
    value: "MEN",
    label: "Men",
  },
  {
    value: "WOMEN",
    label: "Women",
  },
  {
    value: "KIDS",
    label: "Kids",
  },
  {
    value: "TEENS",
    label: "Teens",
  },
  {
    value: "CHILD",
    label: "Child",
  },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]["value"];

export const getCategoryLabel = (category: CategoryValue): string => {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
};

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(price));
};
