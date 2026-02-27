import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DeliveryModel } from './persistence/delivery.model';
import { DeliveryRepository } from './persistence/delivery.repository';
import { DELIVERY_REPOSITORY } from '../domain/delivery.repository.port';
import { GetDeliveryUseCase } from '../application/use-cases/get-delivery.use-case';
import { DeliveriesService } from '../application/deliveries.service';
import { DeliveriesController } from './controllers/deliveries.controller';

@Module({
  imports: [SequelizeModule.forFeature([DeliveryModel])],
  controllers: [DeliveriesController],
  providers: [
    {
      provide: DELIVERY_REPOSITORY,
      useClass: DeliveryRepository,
    },
    GetDeliveryUseCase,
    DeliveriesService,
  ],
  exports: [DELIVERY_REPOSITORY, DeliveriesService],
})
export class DeliveriesModule {}
