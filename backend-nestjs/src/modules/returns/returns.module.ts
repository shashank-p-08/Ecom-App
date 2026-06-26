import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ReturnRequest } from "./entities/return.entity";
import { Order } from "../orders/entities/order.entity";
import { ReturnsController } from "./returns.controller";
import { ReturnsService } from "./returns.service";

@Module({
  imports: [TypeOrmModule.forFeature([ReturnRequest, Order])],
  providers: [ReturnsService],
  controllers: [ReturnsController],
})
export class ReturnsModule {}
