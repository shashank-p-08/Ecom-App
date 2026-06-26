import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import { CreateReturnDto } from "./dto/create-return.dto";
import { ReturnRequest } from "./entities/return.entity";
import { Order } from "../orders/entities/order.entity";

@Injectable()
export class ReturnsService {
  constructor(
    @InjectRepository(ReturnRequest)
    private readonly returnRepository: Repository<ReturnRequest>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  async getReturns(user: User) {
    return this.returnRepository.find({
      where: { user_id: user.id },
      order: { created_at: "DESC" },
    });
  }

  async requestReturn(user: User, dto: CreateReturnDto) {
    const order = await this.orderRepository.findOne({
      where: { id: dto.order_id, user_id: user.id },
    });
    if (!order) {
      throw new NotFoundException("Order not found");
    }

    const returnItem = this.returnRepository.create({
      user_id: user.id,
      order_id: dto.order_id,
      reason: dto.reason,
      item_ids: dto.item_ids,
      status: "Pending",
    });
    const saved = await this.returnRepository.save(returnItem);

    order.status = "Returned";
    await this.orderRepository.save(order);

    const { user: _user, ...safeReturn } = saved as any;
    return safeReturn;
  }
}
