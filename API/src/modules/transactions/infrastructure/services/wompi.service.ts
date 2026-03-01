import * as crypto from 'crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TransactionStatus } from '../../domain/transaction.entity';
import { TransactionErrors } from '../../domain/transaction.errors';
import { Result, fail, ok } from '../../../../shared/result/result.type';
import { HttpClient } from '../../../../shared/libs/http.client';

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

interface WompiCardTokenResponse {
  data: { id: string };
}

interface WompiMerchantResponse {
  data: { presigned_acceptance: { acceptance_token: string } };
}

interface WompiTransactionResponse {
  data: { id: string; status: string };
}

@Injectable()
export class WompiService {
  private readonly logger = new Logger(WompiService.name);
  private readonly apiUrl: string;
  private readonly publicKey: string;
  private readonly privateKey: string;
  private readonly integrityKey: string;

  constructor(
    private readonly config: ConfigService,
    private readonly httpClient: HttpClient,
  ) {
    this.apiUrl = config.get<string>('WOMPI_API_URL') as string;
    this.publicKey = config.get<string>('WOMPI_PUBLIC_KEY') as string;
    this.privateKey = config.get<string>('WOMPI_PRIVATE_KEY') as string;
    this.integrityKey = config.get<string>('WOMPI_INTEGRITY_KEY') as string;
  }

  async processPayment(input: WompiPaymentInput): Promise<Result<WompiPaymentResult>> {
    try {
      const cardToken = await this.tokenizeCard(input);
      const acceptanceToken = await this.getAcceptanceToken();
      const signature = this.buildSignature(input.reference, input.totalInCents);

      const result = await this.httpClient.post<WompiTransactionResponse>(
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
        { headers: { Authorization: `Bearer ${this.privateKey}` } },
      );

      if (!result.success) return fail(TransactionErrors.paymentFailed(result.error.message));

      const wompiTransaction = result.data.data;
      const finalStatus = await this.pollTransactionStatus(wompiTransaction.id);
      const status = this.mapStatus(finalStatus);

      return ok({ wompiId: wompiTransaction.id, status });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Error desconocido en pasarela de pago';
      this.logger.error(`Wompi payment failed: ${message}`);
      return fail(TransactionErrors.paymentFailed(message));
    }
  }

  private async pollTransactionStatus(wompiId: string): Promise<string> {
    const maxAttempts = 5;
    const delayMs = 1000;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise(resolve => setTimeout(resolve, delayMs));

      const result = await this.httpClient.get<WompiTransactionResponse>(
        `${this.apiUrl}/transactions/${wompiId}`,
        { headers: { Authorization: `Bearer ${this.privateKey}` } },
      );

      if (!result.success) break;

      const status = result.data.data.status;
      if (status !== 'PENDING') return status;
    }

    return 'PENDING';
  }

  private async tokenizeCard(input: WompiPaymentInput): Promise<string> {
    const result = await this.httpClient.post<WompiCardTokenResponse>(
      `${this.apiUrl}/tokens/cards`,
      {
        number: input.number,
        cvc: input.cvc,
        exp_month: input.expMonth,
        exp_year: input.expYear,
        card_holder: input.cardHolder,
      },
      { headers: { Authorization: `Bearer ${this.publicKey}` } },
    );

    if (!result.success) throw new Error(result.error.message);
    return result.data.data.id;
  }

  private async getAcceptanceToken(): Promise<string> {
    const result = await this.httpClient.get<WompiMerchantResponse>(
      `${this.apiUrl}/merchants/${this.publicKey}`,
    );

    if (!result.success) throw new Error(result.error.message);
    return result.data.data.presigned_acceptance.acceptance_token;
  }

  private buildSignature(reference: string, totalInCents: number): string {
    return crypto
      .createHash('sha256')
      .update(`${reference}${totalInCents}COP${this.integrityKey}`)
      .digest('hex');
  }

  private mapStatus(wompiStatus: string): TransactionStatus {
    const map: Record<string, TransactionStatus> = {
      APPROVED: TransactionStatus.APPROVED,
      DECLINED: TransactionStatus.DECLINED,
      ERROR: TransactionStatus.ERROR,
      PENDING: TransactionStatus.PENDING,
      VOIDED: TransactionStatus.DECLINED,
    };
    return map[wompiStatus] ?? TransactionStatus.ERROR;
  }
}
