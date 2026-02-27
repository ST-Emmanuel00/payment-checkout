import { Inject, Injectable } from '@nestjs/common';
import type { Transaction } from '../../domain/transaction.entity';
import { TRANSACTION_REPOSITORY } from '../../domain/transaction.repository.port';
import type { TransactionRepositoryPort } from '../../domain/transaction.repository.port';
import { TransactionErrors } from '../../domain/transaction.errors';
import { Result, fail, ok } from '../../../../shared/result/result.type';

@Injectable()
export class GetTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepo: TransactionRepositoryPort,
  ) {}

  async execute(id: string): Promise<Result<Transaction>> {
    const transaction = await this.transactionRepo.findById(id);
    if (!transaction) return fail(TransactionErrors.notFound());
    return ok(transaction);
  }
}
