export class WishlistItemResponseDto {
  id: number;
  product_id: number;
  name: string;
  price: number;
  image: string;
  category: string;

  constructor(wishlistItem: any) {
    this.id = wishlistItem.id;
    this.product_id = wishlistItem.product_id;

    // Flatten product data
    if (wishlistItem.product) {
      this.name = wishlistItem.product.name;
      this.price = Number(wishlistItem.product.price);
      this.image = wishlistItem.product.image;
      // Get category name from product's category relation if available
      this.category =
        wishlistItem.product.categoryRelation?.name || "Uncategorized";
    }
  }
}
