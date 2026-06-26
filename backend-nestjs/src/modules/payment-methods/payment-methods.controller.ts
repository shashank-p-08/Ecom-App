import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreatePaymentMethodDto } from "./dto/create-payment-method.dto";
import { UpdatePaymentMethodDto } from "./dto/update-payment-method.dto";
import { PaymentMethodsService } from "./payment-methods.service";

@Controller("payment-methods")
@UseGuards(JwtAuthGuard)
export class PaymentMethodsController {
  constructor(private readonly paymentMethodsService: PaymentMethodsService) {}

  @Get()
  getMethods(@CurrentUser() user: any) {
    return this.paymentMethodsService.getMethods(user);
  }

  @Post()
  addMethod(@CurrentUser() user: any, @Body() dto: CreatePaymentMethodDto) {
    return this.paymentMethodsService.addMethod(user, dto);
  }

  @Put(":id")
  updateMethod(
    @CurrentUser() user: any,
    @Param("id") id: string,
    @Body() dto: UpdatePaymentMethodDto,
  ) {
    return this.paymentMethodsService.updateMethod(user, Number(id), dto);
  }

  @Delete(":id")
  removeMethod(@CurrentUser() user: any, @Param("id") id: string) {
    return this.paymentMethodsService.removeMethod(user, Number(id));
  }
}
