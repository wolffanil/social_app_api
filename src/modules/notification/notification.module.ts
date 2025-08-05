import { Global, Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { MongooseModule } from '@nestjs/mongoose';
import {
  NotificationSchema,
  NotificationSchemaName,
} from './schemas/notification.schema';
import { NotificationGateway } from './notification.gateway';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: NotificationSchemaName, schema: NotificationSchema },
    ]),
  ],
  controllers: [NotificationController],
  providers: [NotificationService, NotificationGateway],
  exports: [NotificationService],
})
export class NotificationModule {}
