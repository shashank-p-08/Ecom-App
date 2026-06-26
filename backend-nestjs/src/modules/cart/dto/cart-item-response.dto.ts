export class CartItemResponseDto {
  id: number;
  product_id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;

  constructor(cartItem: any) {
    this.id = cartItem.id;
    this.product_id = cartItem.product_id;
    this.quantity = cartItem.quantity;

    // Flatten product data
    if (cartItem.product) {
      this.name = cartItem.product.name;
      this.price = Number(cartItem.product.price);
      this.image = cartItem.product.image;
      // Get category name from product's category relation if available
      this.category =
        cartItem.product.categoryRelation?.name || "Uncategorized";
    }
  }
}
