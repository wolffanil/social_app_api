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
import { ConversationService } from './conversation.service';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { CreatePrivateConversation } from './dto/create-private-conversation.dto';
import { CreateGroupConversation } from './dto/create-group-conversation.dto';
import { TransformDTO } from 'src/shared/interceptors/transform-dto.interceptor';
import { ResponseConversation } from './dto/response-conversation.dto';
import { ParseObjectIdPipe } from 'src/shared/pipes/parse-object-id.pipe';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { RemoveParticipantsDto } from './dto/remove-participants.dto';

@Controller('conversations')
@UseGuards(AuthGuard)
@TransformDTO(ResponseConversation)
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Get()
  async findAll(
    @CurrentUser() currentUser: IUserPayload,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('cursor') cursor: string,
  ) {
    return this.conversationService.findAll(currentUser, limit, cursor);
  }

  @Get(':id')
  async findById(@Param('id', ParseObjectIdPipe) id: string) {
    return this.conversationService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
    @Body() dto: UpdateConversationDto,
  ) {
    return this.conversationService.update(id, currentUser, dto);
  }

  @Patch(':id/add-members')
  async addMembers(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
    @Body() dto: AddParticipantsDto,
  ) {
    return this.conversationService.addParticipants(id, currentUser, dto);
  }

  @Patch(':id/remove-members')
  async removeMembers(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
    @Body() dto: RemoveParticipantsDto,
  ) {
    return this.conversationService.removeParticipants(id, currentUser, dto);
  }

  @Post('private')
  async createPrivate(
    @CurrentUser() currentUser: IUserPayload,
    @Body() dto: CreatePrivateConversation,
  ) {
    return this.conversationService.createPrivate(dto, currentUser);
  }

  @Post('group')
  async createGroup(
    @CurrentUser() currentUser: IUserPayload,
    @Body() dto: CreateGroupConversation,
  ) {
    return this.conversationService.createGroup(dto, currentUser);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.conversationService.remove(id, currentUser);
  }
}
