import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { StripeService } from "./stripe.service";

@Controller()
@UseGuards(JwtAuthGuard)
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  @Get("stripe/config")
  getConfig() {
    return this.stripeService.getConfig();
  }

  @Post("create-payment-intent")
  async createPaymentIntent(@Body("amount") amount: number) {
    return this.stripeService.createPaymentIntent(amount);
  }

  @Post("confirm-payment")
  async confirmPayment(@Body() data: any) {
    return this.stripeService.confirmPayment(data);
  }

  @Post("charge-card")
  async chargeCard(@Body() data: any) {
    return this.stripeService.chargeCard(data);
  }
}
