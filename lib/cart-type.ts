export type CartProduct = {
  id: string;
  name: string;
  price: number;
};

export type CartItemView = {
  productVariantId: string;
  quantity: number;
  size: string;
  color: string;
  stock: number;
  imageUrl: string;
  product: CartProduct;
};
