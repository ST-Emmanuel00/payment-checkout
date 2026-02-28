import { Test, TestingModule } from '@nestjs/testing';
import { SequelizeModule, getModelToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { CustomerRepository } from '../customer.repository';
import { CustomerModel } from '../customer.model';
import { buildDbOptions, resetDatabase } from 'test/integration/db-setup';
import { CUSTOMER_REPOSITORY } from 'src/modules/customers/domain/customer.repository.port';

describe('CustomerRepository (integración)', () => {
  let module: TestingModule;
  let repo: CustomerRepository;
  let model: typeof CustomerModel;
  let sequelize: Sequelize;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        SequelizeModule.forRoot(buildDbOptions()),
        SequelizeModule.forFeature([CustomerModel]),
      ],
      providers: [
        CustomerRepository,
        { provide: CUSTOMER_REPOSITORY, useExisting: CustomerRepository },
      ],
    }).compile();

    repo = module.get(CustomerRepository);
    model = module.get(getModelToken(CustomerModel));
    sequelize = module.get(Sequelize);
    await resetDatabase(sequelize);
  });

  afterAll(async () => module.close());

  afterEach(async () => {
    await model.destroy({ where: {} });
  });

  describe('upsertByEmail()', () => {
    it('crea un cliente nuevo cuando el email no existe', async () => {
      const result = await repo.upsertByEmail({
        email: 'nuevo@ejemplo.com',
        fullName: 'Usuario Nuevo',
        phone: '+573001234567',
      });

      expect(result.id).toBeDefined();
      expect(result.email).toBe('nuevo@ejemplo.com');
      expect(result.fullName).toBe('Usuario Nuevo');
      expect(result.phone).toBe('+573001234567');
    });

    it('solo existe un registro cuando se hace upsert con el mismo email', async () => {
      await repo.upsertByEmail({ email: 'upsert@ejemplo.com', fullName: 'Original' });
      await repo.upsertByEmail({ email: 'upsert@ejemplo.com', fullName: 'Actualizado' });

      const count = await model.count({ where: { email: 'upsert@ejemplo.com' } });
      expect(count).toBe(1);
    });

    it('persiste sin teléfono cuando phone es undefined', async () => {
      const result = await repo.upsertByEmail({
        email: 'sintelefono@ejemplo.com',
        fullName: 'Sin Teléfono',
      });

      expect(result.phone).toBeNull();
    });
  });

  describe('findById()', () => {
    it('retorna null si el cliente no existe', async () => {
      const result = await repo.findById('550e8400-e29b-41d4-a716-446655440099');
      expect(result).toBeNull();
    });

    it('retorna el cliente correcto con todos sus campos', async () => {
      const created = await model.create({
        email: 'buscar@ejemplo.com',
        fullName: 'Cliente Búsqueda',
        phone: '+573009876543',
      });

      const result = await repo.findById(created.id);

      expect(result).not.toBeNull();
      expect(result!.id).toBe(created.id);
      expect(result!.email).toBe('buscar@ejemplo.com');
      expect(result!.fullName).toBe('Cliente Búsqueda');
    });
  });
});
