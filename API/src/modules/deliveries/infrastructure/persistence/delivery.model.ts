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
  UpdatedAt,
} from 'sequelize-typescript';
import { CustomerModel } from '../../../customers/infrastructure/persistence/customer.model';
import { ProductModel } from '../../../products/infrastructure/persistence/product.model';
import { TransactionModel } from '../../../transactions/infrastructure/persistence/transaction.model';

@Table({ tableName: 'deliveries', underscored: true })
export class DeliveryModel extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => TransactionModel)
  @Column({ field: 'transaction_id', type: DataType.UUID, allowNull: false })
  declare transactionId: string;

  @BelongsTo(() => TransactionModel)
  declare transaction: TransactionModel;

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

  @Column({ type: DataType.STRING(500), allowNull: false })
  declare address: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare city: string;

  @Default('PENDING')
  @Column({
    type: DataType.ENUM('PENDING', 'SHIPPED', 'DELIVERED'),
    allowNull: false,
  })
  declare status: string;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;
}
