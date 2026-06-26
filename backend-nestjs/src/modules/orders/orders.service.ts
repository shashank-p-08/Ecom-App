import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProductsService } from "../products/products.service";
import { User } from "../users/entities/user.entity";
import { CreateOrderDto } from "./dto/create-order.dto";
import { OrderResponseDto } from "./dto/order-response.dto";
import { OrderItem } from "./entities/order-item.entity";
import { Order } from "./entities/order.entity";

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly productsService: ProductsService,
  ) {}

  async getOrders(user: User) {
    const orders = await this.orderRepository.find({
      where: { user_id: user.id },
      relations: ["items", "items.product"],
    });
    return orders.map((order) => new OrderResponseDto(order));
  }

  async createOrder(user: User, createOrderDto: CreateOrderDto) {
    if (!createOrderDto.items?.length) {
      throw new BadRequestException("Order must include at least one item");
    }

    const items = await Promise.all(
      createOrderDto.items.map(async (item) => {
        const product = await this.productsService.findById(item.product_id);

        return this.orderItemRepository.create({
          product_id: product.id,
          price: item.price,
          quantity: item.quantity,
        });
      }),
    );

    const order = this.orderRepository.create({
      user_id: user.id,
      total: createOrderDto.total,
      shipping_address: createOrderDto.shipping_address,
      payment_method: createOrderDto.payment_method,
      status: "Processing",
      items,
    });

    const saved = await this.orderRepository.save(order);
    // Reload with relations for response
    const reloaded = await this.orderRepository.findOne({
      where: { id: saved.id },
      relations: ["items", "items.product"],
    });
    return new OrderResponseDto(reloaded);
  }

  async cancelOrder(user: User, id: number) {
    const order = await this.orderRepository.findOne({
      where: { id, user_id: user.id },
    });
    if (!order) {
      throw new NotFoundException("Order not found");
    }
    if (order.status === "Cancelled") {
      const reloaded = await this.orderRepository.findOne({
        where: { id: order.id },
        relations: ["items", "items.product"],
      });
      return new OrderResponseDto(reloaded);
    }
    order.status = "Cancelled";
    const saved = await this.orderRepository.save(order);
    // Reload with relations for response
    const reloaded = await this.orderRepository.findOne({
      where: { id: saved.id },
      relations: ["items", "items.product"],
    });
    return new OrderResponseDto(reloaded);
  }
}
