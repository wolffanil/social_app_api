import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  NotificationDocument,
  NotificationSchemaName,
} from './schemas/notification.schema';
import { Model } from 'mongoose';
import { transformDto } from 'src/shared/utils/transform-dto.utils';
import { ResponseNotificationDto } from './dto/response-notification.dto';
import { NotificationGateway } from './notification.gateway';

@Injectable()
export class NotificationService {
  public constructor(
    @InjectModel(NotificationSchemaName)
    private readonly notificationModel: Model<NotificationDocument>,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  async create(
    senderId: string,
    receiverId: string,
    type: INotificationType,
    content: string,
    linkToId?: string,
  ) {
    const notification = await this.notificationModel.create({
      sender: senderId,
      receiver: receiverId,
      type,
      content,
      linkToId,
    });

    const populatedNotification = await this.findOne(
      notification._id.toString(),
    );

    const responseNotification = transformDto(
      ResponseNotificationDto,
      populatedNotification,
    );

    this.notificationGateway.handleCreateNotification(
      receiverId,
      responseNotification,
    );

    return notification;
  }

  async findAll(currentUser: IUserPayload, limit: number, cursor: string) {
    const query: Record<string, any> = { receiver: currentUser._id };

    if (cursor) {
      query.createdAt = { $lt: new Date(cursor) };
    }

    const notifications = await this.notificationModel
      .find(query)
      .limit(limit + 1)
      .sort({ createdAt: -1 })
      .populate('sender', '_id name avatar')
      .lean();

    const hasNextPage = notifications.length > limit;
    const items = hasNextPage ? notifications.slice(0, -1) : notifications;

    return {
      items,
      hasNextPage,
      cursor: hasNextPage ? items[items.length - 1].createdAt : null,
    };
  }

  async markAsRead(id: string) {
    const notification = await this.findOne(id);

    notification.isRead = true;

    await notification.save();

    return;
  }

  async markAllRead(currentUser: IUserPayload) {
    await this.notificationModel.updateMany(
      {
        receiver: currentUser._id,
        isRead: false,
      },
      { isRead: true },
    );

    return;
  }

  private async findOne(id: string) {
    const notification = await this.notificationModel
      .findById(id)
      .populate('sender', '_id name avatar');

    if (!notification) throw new NotFoundException('Notification not found');

    return notification;
  }
}
