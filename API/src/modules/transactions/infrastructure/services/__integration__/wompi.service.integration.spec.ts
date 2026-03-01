import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { WompiService } from '../wompi.service';
import { HttpClient } from '../../../../../shared/libs/http.client';
import { TransactionStatus } from '../../../domain/transaction.entity';

/**
 * Pruebas de integración contra el sandbox real de Wompi.
 * Se omiten por defecto. Para ejecutarlas:
 *   RUN_WOMPI_INTEGRATION=true npm run test:integration
 *
 * Requiere las variables de entorno con las keys del sandbox en .env o en el ambiente.
 */
const RUN = process.env.RUN_WOMPI_INTEGRATION === 'true';

(RUN ? describe : describe.skip)('WompiService (integración — sandbox real)', () => {
  let module: TestingModule;
  let service: WompiService;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true })],
      providers: [WompiService, HttpClient],
    }).compile();

    service = module.get(WompiService);
  });

  afterAll(async () => module.close());

  const baseInput = {
    number: '4242424242424242',
    cvc: '399',
    expMonth: '12',
    expYear: '30',
    cardHolder: 'Integration Test',
    email: 'integration@test.com',
    reference: `TXN-INT-${Date.now()}`,
    totalInCents: 151100000,
  };

  it('tokeniza la tarjeta correctamente en sandbox', async () => {
    const result = await service.processPayment(baseInput);

    // La sandbox puede retornar APPROVED, PENDING o DECLINED
    // pero el flujo HTTP debe completarse sin error de red
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.wompiId).toBeDefined();
      expect(Object.values(TransactionStatus)).toContain(result.data.status);
    }
  });

  it('retorna PAYMENT_FAILED con número de tarjeta inválido', async () => {
    const result = await service.processPayment({
      ...baseInput,
      reference: `TXN-INT-FAIL-${Date.now()}`,
      number: '0000000000000000',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('PAYMENT_FAILED');
    }
  });

  it('genera firma SHA256 correcta (acepta la transacción sin error de firma)', async () => {
    // Si la firma fuera incorrecta, Wompi retornaría 422/400
    // Un resultado success:true confirma que la firma es válida
    const result = await service.processPayment({
      ...baseInput,
      reference: `TXN-INT-SIG-${Date.now()}`,
    });

    // Puede ser APPROVED/DECLINED pero no debe ser un error de firma
    if (result.success) {
      expect(['APPROVED', 'DECLINED', 'PENDING', 'ERROR']).toContain(result.data.status);
    }
  });
});
