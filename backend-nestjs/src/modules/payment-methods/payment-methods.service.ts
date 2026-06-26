import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import { CreatePaymentMethodDto } from "./dto/create-payment-method.dto";
import { UpdatePaymentMethodDto } from "./dto/update-payment-method.dto";
import { PaymentMethod } from "./entities/payment-method.entity";

@Injectable()
export class PaymentMethodsService {
  constructor(
    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepository: Repository<PaymentMethod>,
  ) {}

  async getMethods(user: User) {
    return this.paymentMethodRepository.find({ where: { user_id: user.id } });
  }

  async addMethod(user: User, dto: CreatePaymentMethodDto) {
    if (dto.is_default) {
      await this.paymentMethodRepository.update(
        { user_id: user.id, is_default: true },
        { is_default: false },
      );
    }

    const method = this.paymentMethodRepository.create({
      user_id: user.id,
      type: dto.type,
      brand: dto.brand,
      last4: dto.last4,
      upi_id: dto.upi_id,
      is_default: dto.is_default ?? false,
    });

    return this.paymentMethodRepository.save(method);
  }

  async updateMethod(user: User, id: number, dto: UpdatePaymentMethodDto) {
    const method = await this.paymentMethodRepository.findOne({
      where: { id, user_id: user.id },
    });
    if (!method) {
      throw new NotFoundException("Payment method not found");
    }

    if (dto.is_default) {
      await this.paymentMethodRepository.update(
        { user_id: user.id, is_default: true },
        { is_default: false },
      );
    }

    Object.assign(method, dto);
    return this.paymentMethodRepository.save(method);
  }

  async removeMethod(user: User, id: number) {
    const method = await this.paymentMethodRepository.findOne({
      where: { id, user_id: user.id },
    });
    if (!method) {
      throw new NotFoundException("Payment method not found");
    }

    await this.paymentMethodRepository.remove(method);
    return { success: true };
  }
}
