import { Injectable } from '@nestjs/common';
import { CreateTransactionUseCase } from './use-cases/create-transaction.use-case';
import { GetTransactionUseCase } from './use-cases/get-transaction.use-case';
import { PayTransactionUseCase } from './use-cases/pay-transaction.use-case';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { PayTransactionDto } from './dto/pay-transaction.dto';
import { Transaction } from '../domain/transaction.entity';
import { Result } from '../../../shared/result/result.type';

@Injectable()
export class TransactionsService {
  constructor(
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    private readonly getTransactionUseCase: GetTransactionUseCase,
    private readonly payTransactionUseCase: PayTransactionUseCase,
  ) {}

  create(dto: CreateTransactionDto): Promise<Result<Transaction>> {
    return this.createTransactionUseCase.execute(dto);
  }

  findById(id: string): Promise<Result<Transaction>> {
    return this.getTransactionUseCase.execute(id);
  }

  pay(id: string, dto: PayTransactionDto): Promise<Result<Transaction>> {
    return this.payTransactionUseCase.execute(id, dto);
  }
}
