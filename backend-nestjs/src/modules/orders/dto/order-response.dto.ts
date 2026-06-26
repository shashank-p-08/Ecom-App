import { OrderItemResponseDto } from "./order-item-response.dto";

export class OrderResponseDto {
  id: number;
  user_id: number;
  total: number;
  status: string;
  shipping_address?: string;
  payment_method?: string;
  created_at: Date;
  items: OrderItemResponseDto[];

  constructor(order: any) {
    this.id = order.id;
    this.user_id = order.user_id || order.user?.id;
    this.total = order.total;
    this.status = order.status;
    this.shipping_address = order.shipping_address;
    this.payment_method = order.payment_method;
    this.created_at = order.created_at;
    this.items = (order.items || []).map(
      (item: any) => new OrderItemResponseDto(item),
    );
  }
}
