import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  FriendRequestDocument,
  FriendRequestSchemaName,
} from './schemas/friend-request.schema';
import { Model } from 'mongoose';
import { UserService } from '../user/user.service';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { FriendGateway } from './friend.gateway';
import { transformDto } from 'src/shared/utils/transform-dto.utils';
import { ResponseFriendDto } from './dto/response-friend.dto';
import { ResponseRequestFriendDto } from './dto/response-request-friend.dto';

@Injectable()
export class FriendService {
  public constructor(
    @InjectModel(FriendRequestSchemaName)
    private readonly friendRequestModel: Model<FriendRequestDocument>,
    private readonly userService: UserService,
    private readonly friendGateway: FriendGateway,
  ) {}

  async create(@CurrentUser() currentUser: IUserPayload, receiverId: string) {
    const receiver = await this.userService.findById(receiverId);

    if (receiver._id.toString() === currentUser._id)
      throw new BadRequestException('Cannot send a friend request to yourself');

    const existRequest = await this.friendRequestModel.findOne({
      sender: currentUser._id,
      receiver: receiver._id,
      status: { $in: ['pending', 'accept'] },
    });

    if (existRequest)
      throw new BadRequestException('The friend request already sent');

    const friendRequest = await this.friendRequestModel.create({
      sender: currentUser._id,
      receiver: receiver._id,
    });

    const populatedRequest = await this.findOne(friendRequest._id.toString());

    const responseData = transformDto(
      ResponseRequestFriendDto,
      populatedRequest,
    );

    this.friendGateway.handleSendFriendRequest(receiverId, responseData);

    return friendRequest;
  }

  async remove(currentUser: IUserPayload, receiverId: string) {
    const receiver = await this.userService.findById(receiverId);

    const friendRequest = await this.friendRequestModel.findOne({
      sender: currentUser._id,
      receiver: receiver._id,
      status: 'pending',
    });

    if (!friendRequest) throw new NotFoundException('Friend request not found');

    await friendRequest.deleteOne();

    this.friendGateway.handleCancelRequest(
      receiverId,
      friendRequest.sender._id.toString(),
      friendRequest._id.toString(),
    );

    return;
  }

  async acceptRequest(requestId: string, currentUser: IUserPayload) {
    const friendRequest = await this.friendRequestModel
      .findById(requestId)
      .populate('sender', '_id name avatar');

    if (!friendRequest) throw new NotFoundException('Friend request not found');

    if (friendRequest.status !== 'pending')
      throw new BadRequestException('status must be pending');

    if (friendRequest.receiver._id.toString() !== currentUser._id)
      throw new ForbiddenException('you must accept request');

    friendRequest.status = 'accept';

    await friendRequest.save();

    await Promise.all([
      this.userService.addFriend(
        friendRequest.sender._id.toString(),
        friendRequest.receiver._id.toString(),
      ),
      this.userService.addFriend(
        friendRequest.receiver._id.toString(),
        friendRequest.sender._id.toString(),
      ),
    ]);

    const responseFriendRequestDto = transformDto(
      ResponseFriendDto,
      friendRequest,
    );

    this.friendGateway.handleAcceptRequest({
      friendRequestId: requestId,
      _id: friendRequest.sender._id.toString(),
      name: friendRequest.sender.name,
      avatar: responseFriendRequestDto.senderAvatarUrl,
    });

    return;
  }

  async rejectRequest(requestId: string, currentUser: IUserPayload) {
    const friendRequest = await this.friendRequestModel.findById(requestId);

    if (!friendRequest) throw new NotFoundException('Friend request not found');

    if (friendRequest.status !== 'pending')
      throw new BadRequestException('status must be pending');

    if (friendRequest.receiver._id.toString() !== currentUser._id)
      throw new ForbiddenException('you must accept request');

    friendRequest.status = 'reject';

    await friendRequest.save();

    this.friendGateway.handleRejectRequest(
      friendRequest.sender._id.toString(),
      requestId,
    );

    return;
  }

  async getCurrentRequestPending(currentUser: IUserPayload) {
    return await this.friendRequestModel
      .find({
        sender: currentUser._id,
        status: 'pending',
      })
      .populate('sender', 'name email avatar')
      .populate('receiver', 'name email avatar');
  }

  async getCurrentFriends(currentUser: IUserPayload) {
    return await this.userService.getFriends(currentUser._id);
  }

  private async findOne(id: string) {
    return await this.friendRequestModel
      .findById(id)
      .populate('sender', 'name email avatar')
      .populate('receiver', 'name email avatar');
  }
}
