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
