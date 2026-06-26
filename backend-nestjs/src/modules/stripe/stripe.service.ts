import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private readonly stripe: Stripe | null;
  private readonly publicKey: string;
  private readonly MIN_AMOUNT_INR = 50;

  constructor(private readonly configService: ConfigService) {
    const secretKey = configService.get<string>('STRIPE_SECRET_KEY');
    this.publicKey = configService.get<string>('STRIPE_PUBLIC_KEY') || '';
    this.stripe = secretKey ? new Stripe(secretKey, { apiVersion: '2023-10-16' }) : null;
  }

  getConfig() {
    return {
      publishableKey: this.publicKey,
    };
  }

  async createPaymentIntent(amount: number) {
    if (amount < this.MIN_AMOUNT_INR) {
      throw new Error(`Minimum order amount is ₹${this.MIN_AMOUNT_INR}. Current total: ₹${amount.toFixed(2)}`);
    }

    if (!this.stripe) {
      return { clientSecret: `test_client_secret_${amount}` };
    }

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'inr',
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never',
      },
    });

    return { clientSecret: paymentIntent.client_secret };
  }

  async confirmPayment(data: any) {
    if (!this.stripe) {
      return { success: true, data };
    }

    const intent = await this.stripe.paymentIntents.confirm(data.paymentIntentId);
    return intent;
  }

  async chargeCard(data: any) {
    const { amount, paymentMethodId } = data;

    if (amount < this.MIN_AMOUNT_INR) {
      throw new Error(`Minimum order amount is ₹${this.MIN_AMOUNT_INR}. Current total: ₹${amount.toFixed(2)}`);
    }

    if (!this.stripe) {
      return { success: true, charged: true, amount };
    }

    if (!paymentMethodId) {
      throw new Error('Payment method is required');
    }

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'inr',
      payment_method: paymentMethodId,
      payment_method_types: ['card'],
      confirm: true,
      return_url: this.configService.get<string>('API_URL') || 'http://localhost:5000/api',
    });

    return paymentIntent;
  }
  
}