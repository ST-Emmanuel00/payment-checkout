import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { WompiService } from '../wompi.service';
import { HttpClient } from '../../../../../shared/libs/http.client';
import { AppError } from '../../../../../shared/errors/app.error';

const mockConfig = {
  get: jest.fn((key: string, fallback?: string) => {
    const values: Record<string, string> = {
      WOMPI_API_URL: 'https://api-sandbox.wompi.dev/v1',
      WOMPI_PUBLIC_KEY: 'pub_test_key',
      WOMPI_PRIVATE_KEY: 'prv_test_key',
      WOMPI_INTEGRITY_KEY: 'integrity_test_key',
    };
    return values[key] ?? fallback ?? '';
  }),
};

const validInput = {
  number: '4242424242424242',
  cvc: '123',
  expMonth: '12',
  expYear: '29',
  cardHolder: 'Test User',
  email: 'test@example.com',
  reference: 'TXN-123456',
  totalInCents: 151100000,
};

describe('WompiService', () => {
  let service: WompiService;
  let httpClient: jest.Mocked<HttpClient>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WompiService,
        { provide: ConfigService, useValue: mockConfig },
        { provide: HttpClient, useValue: { get: jest.fn(), post: jest.fn() } },
      ],
    }).compile();

    service = module.get(WompiService);
    httpClient = module.get(HttpClient);
    jest.clearAllMocks();
  });

  describe('processPayment()', () => {
    it('should return ok with wompiId and APPROVED status', async () => {
      httpClient.post
        .mockResolvedValueOnce({ success: true, data: { data: { id: 'tok_123' } } })
        .mockResolvedValueOnce({
          success: true,
          data: { data: { id: 'wompi-txn-1', status: 'PENDING' } },
        });
      httpClient.get
        .mockResolvedValueOnce({
          success: true,
          data: { data: { presigned_acceptance: { acceptance_token: 'acc_token' } } },
        })
        .mockResolvedValueOnce({
          success: true,
          data: { data: { id: 'wompi-txn-1', status: 'APPROVED' } },
        });

      const result = await service.processPayment(validInput);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.wompiId).toBe('wompi-txn-1');
        expect(result.data.status).toBe('APPROVED');
      }
    });

    it('should map DECLINED status correctly', async () => {
      httpClient.post
        .mockResolvedValueOnce({ success: true, data: { data: { id: 'tok_123' } } })
        .mockResolvedValueOnce({
          success: true,
          data: { data: { id: 'wompi-txn-2', status: 'PENDING' } },
        });
      httpClient.get
        .mockResolvedValueOnce({
          success: true,
          data: { data: { presigned_acceptance: { acceptance_token: 'acc_token' } } },
        })
        .mockResolvedValueOnce({
          success: true,
          data: { data: { id: 'wompi-txn-2', status: 'DECLINED' } },
        });

      const result = await service.processPayment(validInput);

      expect(result.success).toBe(true);
      if (result.success) expect(result.data.status).toBe('DECLINED');
    });

    it('should map VOIDED status to DECLINED', async () => {
      httpClient.post
        .mockResolvedValueOnce({ success: true, data: { data: { id: 'tok_123' } } })
        .mockResolvedValueOnce({
          success: true,
          data: { data: { id: 'wompi-txn-3', status: 'PENDING' } },
        });
      httpClient.get
        .mockResolvedValueOnce({
          success: true,
          data: { data: { presigned_acceptance: { acceptance_token: 'acc_token' } } },
        })
        .mockResolvedValueOnce({
          success: true,
          data: { data: { id: 'wompi-txn-3', status: 'VOIDED' } },
        });

      const result = await service.processPayment(validInput);

      expect(result.success).toBe(true);
      if (result.success) expect(result.data.status).toBe('DECLINED');
    });

    it('should return fail when tokenization fails', async () => {
      httpClient.post.mockResolvedValueOnce({
        success: false,
        error: new AppError('HTTP_ERROR', 'Card tokenization failed'),
      });

      const result = await service.processPayment(validInput);

      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.code).toBe('PAYMENT_FAILED');
    });

    it('should return fail when acceptance token fetch fails', async () => {
      httpClient.post.mockResolvedValueOnce({
        success: true,
        data: { data: { id: 'tok_123' } },
      });
      httpClient.get.mockResolvedValue({
        success: false,
        error: new AppError('HTTP_ERROR', 'Merchant fetch failed'),
      });

      const result = await service.processPayment(validInput);

      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.code).toBe('PAYMENT_FAILED');
    });

    it('should return fail when wompi transaction POST fails', async () => {
      httpClient.post
        .mockResolvedValueOnce({ success: true, data: { data: { id: 'tok_123' } } })
        .mockResolvedValueOnce({
          success: false,
          error: new AppError('HTTP_ERROR', 'Transaction failed'),
        });
      httpClient.get.mockResolvedValue({
        success: true,
        data: { data: { presigned_acceptance: { acceptance_token: 'acc_token' } } },
      });

      const result = await service.processPayment(validInput);

      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.code).toBe('PAYMENT_FAILED');
    });

    it('should map unknown status to ERROR', async () => {
      httpClient.post
        .mockResolvedValueOnce({ success: true, data: { data: { id: 'tok_123' } } })
        .mockResolvedValueOnce({
          success: true,
          data: { data: { id: 'wompi-txn-x', status: 'PENDING' } },
        });
      httpClient.get
        .mockResolvedValueOnce({
          success: true,
          data: { data: { presigned_acceptance: { acceptance_token: 'acc_token' } } },
        })
        .mockResolvedValueOnce({
          success: true,
          data: { data: { id: 'wompi-txn-x', status: 'UNKNOWN_STATUS' } },
        });

      const result = await service.processPayment(validInput);

      expect(result.success).toBe(true);
      if (result.success) expect(result.data.status).toBe('ERROR');
    });
  });
});
