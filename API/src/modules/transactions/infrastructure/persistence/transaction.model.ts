import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  Unique,
  UpdatedAt,
} from 'sequelize-typescript';
import { CustomerModel } from '../../../customers/infrastructure/persistence/customer.model';
import { ProductModel } from '../../../products/infrastructure/persistence/product.model';

@Table({ tableName: 'transactions', underscored: true })
export class TransactionModel extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => CustomerModel)
  @Column({ field: 'customer_id', type: DataType.UUID, allowNull: false })
  declare customerId: string;

  @BelongsTo(() => CustomerModel)
  declare customer: CustomerModel;

  @ForeignKey(() => ProductModel)
  @Column({ field: 'product_id', type: DataType.UUID, allowNull: false })
  declare productId: string;

  @BelongsTo(() => ProductModel)
  declare product: ProductModel;

  @Column({ field: 'wompi_id', type: DataType.STRING(255), allowNull: true })
  declare wompiId: string | null;

  @Default('PENDING')
  @Column({
    type: DataType.ENUM('PENDING', 'APPROVED', 'DECLINED', 'ERROR'),
    allowNull: false,
  })
  declare status: string;

  @Column({ field: 'amount_in_cents', type: DataType.INTEGER, allowNull: false })
  declare amountInCents: number;

  @Default(300000)
  @Column({ field: 'base_fee_cents', type: DataType.INTEGER, allowNull: false })
  declare baseFeeCents: number;

  @Default(800000)
  @Column({ field: 'delivery_fee_cents', type: DataType.INTEGER, allowNull: false })
  declare deliveryFeeCents: number;

  @Column({ field: 'total_in_cents', type: DataType.INTEGER, allowNull: false })
  declare totalInCents: number;

  @Default('COP')
  @Column({ type: DataType.STRING(10), allowNull: false })
  declare currency: string;

  @Unique
  @Column({ type: DataType.STRING(255), allowNull: false })
  declare reference: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;
}
