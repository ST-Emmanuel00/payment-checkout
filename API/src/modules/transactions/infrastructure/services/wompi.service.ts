import * as crypto from 'crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { TransactionStatus } from '../../domain/transaction.entity';
import { TransactionErrors } from '../../domain/transaction.errors';
import { Result, fail, ok } from '../../../../shared/result/result.type';

export interface WompiPaymentInput {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
  email: string;
  reference: string;
  totalInCents: number;
}

export interface WompiPaymentResult {
  wompiId: string;
  status: TransactionStatus;
}

@Injectable()
export class WompiService {
  private readonly logger = new Logger(WompiService.name);
  private readonly apiUrl: string;
  private readonly publicKey: string;
  private readonly privateKey: string;
  private readonly integrityKey: string;

  constructor(private readonly config: ConfigService) {
    this.apiUrl = config.get<string>('WOMPI_API_URL', 'https://api-sandbox.co.uat.wompi.dev/v1');
    this.publicKey = config.get<string>('WOMPI_PUBLIC_KEY', '');
    this.privateKey = config.get<string>('WOMPI_PRIVATE_KEY', '');
    this.integrityKey = config.get<string>('WOMPI_INTEGRITY_KEY', '');
  }

  async processPayment(input: WompiPaymentInput): Promise<Result<WompiPaymentResult>> {
    try {
      const cardToken = await this.tokenizeCard(input);
      const acceptanceToken = await this.getAcceptanceToken();
      const signature = this.buildSignature(input.reference, input.totalInCents);

      const { data: paymentResponse } = await axios.post(
        `${this.apiUrl}/transactions`,
        {
          amount_in_cents: input.totalInCents,
          currency: 'COP',
          signature,
          customer_email: input.email,
          reference: input.reference,
          payment_method: {
            type: 'CARD',
            installments: 1,
            token: cardToken,
          },
          acceptance_token: acceptanceToken,
        },
        {
          headers: { Authorization: `Bearer ${this.privateKey}` },
        },
      );

      const wompiTransaction = paymentResponse.data;
      const status = this.mapStatus(wompiTransaction.status);

      return ok({ wompiId: wompiTransaction.id, status });
    } catch (error: unknown) {
      const message = this.extractErrorMessage(error);
      this.logger.error(`Wompi payment failed: ${message}`);
      return fail(TransactionErrors.paymentFailed(message));
    }
  }

  private async tokenizeCard(input: WompiPaymentInput): Promise<string> {
    const { data } = await axios.post(
      `${this.apiUrl}/tokens/cards`,
      {
        number: input.number,
        cvc: input.cvc,
        exp_month: input.expMonth,
        exp_year: input.expYear,
        card_holder: input.cardHolder,
      },
      {
        headers: { Authorization: `Bearer ${this.publicKey}` },
      },
    );
    return data.data.id as string;
  }

  private async getAcceptanceToken(): Promise<string> {
    const { data } = await axios.get(`${this.apiUrl}/merchants/${this.publicKey}`);
    return data.data.presigned_acceptance.acceptance_token as string;
  }

  private buildSignature(reference: string, totalInCents: number): string {
    return crypto
      .createHash('sha256')
      .update(`${reference}${totalInCents}COP${this.integrityKey}`)
      .digest('hex');
  }

  private mapStatus(wompiStatus: string): TransactionStatus {
    const map: Record<string, TransactionStatus> = {
      APPROVED: 'APPROVED',
      DECLINED: 'DECLINED',
      ERROR: 'ERROR',
      PENDING: 'PENDING',
      VOIDED: 'DECLINED',
    };
    return map[wompiStatus] ?? 'ERROR';
  }

  private extractErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
      return (error.response?.data?.error?.messages?.join(', ') as string) ?? error.message;
    }
    if (error instanceof Error) return error.message;
    return 'Error desconocido en pasarela de pago';
  }
}
