import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { MessageDocument, MessageSchemaName } from './schema/message.schema';
import { Model } from 'mongoose';
import { SendMessageDto } from './dto/send-message.dto';
import { ConversationService } from '../conversation/conversation.service';
import { UpdateMessageDto } from './dto/update-message.dto';
import { UserService } from '../user/user.service';
import { MessageGateway } from './message.gateway';
import { plainToInstance } from 'class-transformer';
import { ResponseMessageDto } from './dto/response-message.dto';
import { ResponseUserDto } from '../user/dto/response-user.dto';

@Injectable()
export class MessageService {
  public constructor(
    @InjectModel(MessageSchemaName)
    private readonly messageModel: Model<MessageDocument>,
    private readonly conversationService: ConversationService,
    private readonly userService: UserService,
    private readonly messageGateway: MessageGateway,
  ) {}

  async sendMessage(
    conversationId: string,
    currentUser: IUserPayload,
    dto: SendMessageDto,
  ) {
    const { text, mediaFiles } = dto;

    const message = await this.messageModel.create({
      sender: currentUser._id,
      conversation: conversationId,
      text,
      mediaFiles,
      seenBy: [currentUser._id],
    });

    await this.conversationService.updateLastMessage(
      conversationId,
      message._id.toString(),
    );

    const newMessage = await this.messageModel
      .findById(message._id)
      .populate('sender', '_id name avatar')
      .populate('seenBy', '_id name avatar');

    const responseMessage = plainToInstance(ResponseMessageDto, newMessage, {
      excludeExtraneousValues: true,
    });

    this.messageGateway.handleNewMessage(conversationId, responseMessage);

    return;
  }

  async findAllByConversationId(
    conversationId: string,
    limit: number,
    cursor: string,
  ) {
    const query: Record<string, any> = {
      conversation: conversationId,
    };

    if (cursor) {
      query.createdAt = { $gt: new Date(cursor) };
    }

    const messages = await this.messageModel
      .find(query)
      .limit(limit + 1)
      .sort({ createdAt: 1 })
      .populate('sender', '_id name avatar')
      .populate('seenBy', '_id name avatar')
      .lean();

    const hasNextPage = messages.length > limit;
    const items = hasNextPage ? messages.slice(0, -1) : messages;

    return {
      items,
      hasNextPage,
      cursor: hasNextPage ? items[items.length - 1].createdAt : null,
    };
  }

  async update(id: string, dto: UpdateMessageDto, currentUser: IUserPayload) {
    const { text, mediaFiles } = dto;

    const message = await this.findOne(id);

    if (message.sender._id.toString() !== currentUser._id)
      throw new ForbiddenException();

    message.text = text || message.text;
    message.mediaFiles = mediaFiles || message.mediaFiles;

    await message.save();

    const updatedMessage = await this.messageModel
      .findById(message._id)
      .populate('sender', '_id name avatar')
      .populate('seenBy', '_id name avatar');

    const responseMessage = plainToInstance(
      ResponseMessageDto,
      updatedMessage,
      {
        excludeExtraneousValues: true,
      },
    );

    this.messageGateway.handleUpdateMessage(
      updatedMessage.conversation._id.toString(),
      responseMessage,
    );

    return;
  }

  async remove(id: string, currentUser: IUserPayload) {
    const message = await this.findOne(id);

    if (message.sender._id.toString() !== currentUser._id)
      throw new ForbiddenException();

    message.isDelete = true;

    await message.save();

    this.messageGateway.handleRemoveMessage(
      message.conversation._id.toString(),
      message._id.toString(),
    );

    return;
  }

  async seenMessage(id: string, currentUser: IUserPayload) {
    const message = await this.findOne(id);

    const alreadyExist = message.seenBy.some(
      (u) => u._id.toString() === currentUser._id,
    );

    if (!alreadyExist) {
      const user = await this.userService.findById(currentUser._id);
      message.seenBy.push(user);
      await message.save();

      const responseUser = plainToInstance(ResponseUserDto, user, {
        excludeExtraneousValues: true,
      });

      this.messageGateway.handleSeenMessage(
        message.conversation._id.toString(),
        message._id.toString(),
        {
          seenById: responseUser._id,
          seenByName: responseUser.name,
          seenByAvatarUrl: responseUser.avatarUrl,
        },
      );
    }

    return;
  }

  async findOne(id: string) {
    const message = await this.messageModel.findOne({
      _id: id,
      isDelete: false,
    });

    if (!message) throw new NotFoundException('Message not found');

    return message;
  }
}
