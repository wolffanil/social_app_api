import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MessageService } from './message.service';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { SendMessageDto } from './dto/send-message.dto';
import { TransformDTO } from 'src/shared/interceptors/transform-dto.interceptor';
import { ResponseMessageDto } from './dto/response-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { ParseObjectIdPipe } from 'src/shared/pipes/parse-object-id.pipe';

@Controller('messages')
@UseGuards(AuthGuard)
@TransformDTO(ResponseMessageDto)
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Get('conversation/:conversationId')
  async getAllMessages(
    @Param('conversationId', ParseObjectIdPipe) conversationId: string,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('cursor') cursor: string,
  ) {
    return this.messageService.findAllByConversationId(
      conversationId,
      limit,
      cursor,
    );
  }

  @Post('conversation/:conversationId')
  async sendMessage(
    @Param('conversationId', ParseObjectIdPipe) conversationId: string,
    @CurrentUser() currentUser: IUserPayload,
    @Body() dto: SendMessageDto,
  ) {
    return this.messageService.sendMessage(conversationId, currentUser, dto);
  }

  @Patch(':id')
  async updateMessage(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
    @Body() dto: UpdateMessageDto,
  ) {
    return this.messageService.update(id, dto, currentUser);
  }

  @Patch(':id/seen')
  async markSeenMessage(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.messageService.seenMessage(id, currentUser);
  }
  @Delete(':id')
  async removeMessage(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.messageService.remove(id, currentUser);
  }
}
