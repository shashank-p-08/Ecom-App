export class OrderItemResponseDto {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  name: string;
  image: string;

  constructor(orderItem: any) {
    this.id = orderItem.id;
    this.product_id = orderItem.product_id;
    this.quantity = orderItem.quantity;
    this.price = orderItem.price;

    // Include product details
    if (orderItem.product) {
      this.name = orderItem.product.name;
      this.image = orderItem.product.image;
    }
  }
}
