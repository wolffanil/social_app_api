import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { FriendService } from './friend.service';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { ParseObjectIdPipe } from 'src/shared/pipes/parse-object-id.pipe';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { TransformDTO } from 'src/shared/interceptors/transform-dto.interceptor';
import { ResponseRequestFriendDto } from './dto/response-request-friend.dto';
import { ResponseFriendDto } from './dto/response-friend.dto';

@Controller('friends')
@UseGuards(AuthGuard)
export class FriendController {
  constructor(private readonly friendService: FriendService) {}

  @Get()
  @TransformDTO(ResponseFriendDto)
  async getCurrentFriends(@CurrentUser() currentUser: IUserPayload) {
    return this.friendService.getCurrentFriends(currentUser);
  }

  @Get('request-pending')
  @TransformDTO(ResponseRequestFriendDto)
  async getCurrentRequestPending(@CurrentUser() user: IUserPayload) {
    return this.friendService.getCurrentRequestPending(user);
  }

  @Post('request/:receiverId')
  @TransformDTO(ResponseRequestFriendDto)
  async sendFriendRequest(
    @Param('receiverId', ParseObjectIdPipe) receiverId: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.friendService.create(currentUser, receiverId);
  }

  @Post('accept-request/:id')
  @TransformDTO(ResponseRequestFriendDto)
  @HttpCode(HttpStatus.OK)
  async acceptFriendRequest(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.friendService.acceptRequest(id, currentUser);
  }

  @Post('reject-request/:id')
  @HttpCode(HttpStatus.OK)
  @TransformDTO(ResponseRequestFriendDto)
  async rejectFriendRequest(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.friendService.rejectRequest(id, currentUser);
  }

  @Delete('cancel-request/:receiverId')
  @TransformDTO(ResponseRequestFriendDto)
  async cancelFriendRequest(
    @Param('receiverId', ParseObjectIdPipe) receiverId: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.friendService.remove(currentUser, receiverId);
  }
}
