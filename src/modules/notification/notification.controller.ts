import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { TransformDTO } from 'src/shared/interceptors/transform-dto.interceptor';
import { ResponseNotificationDto } from './dto/response-notification.dto';
import { ParseObjectIdPipe } from 'src/shared/pipes/parse-object-id.pipe';

@Controller('notifications')
@UseGuards(AuthGuard)
@TransformDTO(ResponseNotificationDto)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async findAll(
    @CurrentUser() currentUser: IUserPayload,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('cursor') cursor: string,
  ) {
    return this.notificationService.findAll(currentUser, limit, cursor);
  }

  @Patch(':id/read')
  async markAsRead(@Param('id', ParseObjectIdPipe) id: string) {
    return this.notificationService.markAsRead(id);
  }

  @Patch('read-all')
  async markAllRead(@CurrentUser() currentUser: IUserPayload) {
    return this.notificationService.markAllRead(currentUser);
  }
}
