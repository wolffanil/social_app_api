import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  ConversationDocument,
  ConversationSchemaName,
} from './schemas/conversation.schema';
import { Model } from 'mongoose';
import { CreatePrivateConversation } from './dto/create-private-conversation.dto';
import { CreateGroupConversation } from './dto/create-group-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { UserDocument } from '../user/schemas/user.schema';
import { UserService } from '../user/user.service';
import { RemoveParticipantsDto } from './dto/remove-participants.dto';

@Injectable()
export class ConversationService {
  public constructor(
    @InjectModel(ConversationSchemaName)
    private readonly conversationModel: Model<ConversationDocument>,
    private readonly userService: UserService,
  ) {}

  async findAll(currentUser: IUserPayload, limit: number, cursor: string) {
    const query: Record<string, any> = {
      participants: { $in: [currentUser._id] },
    };

    if (cursor) {
      query.updatedAt = { $lt: new Date(cursor) };
    }

    const conversations = await this.conversationModel
      .find(query)
      .sort({ updatedAt: -1 })
      .limit(limit + 1)
      .populate('lastMessage')
      .populate('groupOwner', '_id name email')
      .lean();

    const hasNextPage = conversations.length > limit;
    const items = hasNextPage ? conversations.slice(0, -1) : conversations;

    return {
      items,
      hasNextPage,
      cursor: hasNextPage ? items[items.length - 1].updatedAt : null,
    };
  }

  async findOne(id: string) {
    const conversation = await this.conversationModel
      .findById(id)
      .populate('participants', '_id name email avatar');

    if (!conversation) throw new NotFoundException('Conversation not found');

    return conversation;
  }

  async createPrivate(
    dto: CreatePrivateConversation,
    currentUser: IUserPayload,
  ) {
    const { participantId } = dto;

    const existingConversation = await this.conversationModel.findOne({
      isGroup: false,
      participants: { $all: [currentUser._id, participantId] },
    });

    if (existingConversation) return existingConversation;

    const conversation = await this.conversationModel.create({
      isGroup: false,
      participants: [currentUser._id, participantId],
    });

    return conversation;
  }

  async createGroup(dto: CreateGroupConversation, currentUser: IUserPayload) {
    const { participantIds, groupAvatar, groupName } = dto;

    const conversation = await this.conversationModel.create({
      isGroup: true,
      participants: [currentUser._id, ...participantIds],
      groupOwner: currentUser._id,
      groupAvatar,
      groupName,
    });

    return conversation;
  }

  async update(
    id: string,
    currentUser: IUserPayload,
    dto: UpdateConversationDto,
  ) {
    const { groupAvatar, groupName } = dto;

    const conversation = await this.conversationModel.findById(id);

    if (!conversation) throw new NotFoundException('Conversation not found');

    if (!conversation.isGroup)
      throw new BadRequestException('You can update only group conversation');

    if (currentUser._id !== conversation.groupOwner._id.toString())
      throw new ForbiddenException('You dont have rule');

    conversation.groupAvatar = groupAvatar || conversation.groupAvatar;
    conversation.groupName = groupName || conversation.groupName;

    await conversation.save();

    return;
  }

  async addParticipants(
    id: string,
    currentUser: IUserPayload,
    dto: AddParticipantsDto,
  ) {
    const { participantIds } = dto;

    const conversation = await this.conversationModel.findById(id);

    if (!conversation || !conversation.isGroup)
      throw new NotFoundException('Conversation not found');

    if (conversation.groupOwner._id.toString() !== currentUser._id)
      throw new ForbiddenException('You dont have rule');

    const existingParticipantIds = conversation.participants.map((p) =>
      p._id.toString(),
    );

    const participants: UserDocument[] = [];

    for (const participantId of participantIds) {
      if (!existingParticipantIds.includes(participantId)) {
        const user = await this.userService.findById(participantId);
        participants.push(user);
      }
    }

    conversation.participants = [...conversation.participants, ...participants];

    await conversation.save();

    return;
  }

  async removeParticipants(
    id: string,
    currentUser: IUserPayload,
    dto: RemoveParticipantsDto,
  ) {
    const { participantIds } = dto;

    const conversation = await this.conversationModel.findById(id);

    if (!conversation || !conversation.isGroup)
      throw new NotFoundException('Conversation not found');

    if (conversation.groupOwner._id.toString() !== currentUser._id)
      throw new ForbiddenException('You dont have rule');

    if (participantIds.includes(currentUser._id))
      throw new BadRequestException('Cannot remove owner');

    const filteredParticipants = conversation.participants.filter(
      (p) => !participantIds.includes(p._id.toString()),
    );

    conversation.participants = filteredParticipants;

    await conversation.save();

    return;
  }

  async remove(id: string, currentUser: IUserPayload) {
    const conversation = await this.conversationModel.findById(id);

    if (!conversation) throw new NotFoundException('Conversation not found');

    if (
      conversation.isGroup &&
      conversation.groupOwner._id.toString() !== currentUser._id
    )
      throw new ForbiddenException('');

    await conversation.deleteOne();

    return;
  }

  async updateLastMessage(id: string, lastMessageId: string) {
    const conversation = await this.conversationModel.findByIdAndUpdate(
      id,
      { lastMessage: lastMessageId },
      { new: true },
    );

    if (!conversation) throw new NotFoundException('Conversation not found');

    return;
  }
}
