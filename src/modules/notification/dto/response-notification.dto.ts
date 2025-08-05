import { Expose, Transform } from 'class-transformer';
import { ObjectId } from 'src/shared/decorators/object-id.decorator';

export class ResponseNotificationDto {
  @Expose()
  @ObjectId()
  _id: string;

  @Expose()
  @Transform(({ obj }) => obj.sender._id.toString())
  senderId: string;

  @Expose()
  @Transform(({ obj }) => obj.sender.name)
  senderName: string;

  @Expose()
  @Transform(({ obj }) =>
    obj?.sender?.avatar?.public_id
      ? `https://res.cloudinary.com/${process.env.CLOUDINARY_NAME}/image/upload/v${obj.sender?.avatar?.version}/${obj.sender?.avatar?.display_name}.${obj.sender?.avatar?.format}`
      : null,
  )
  senderAvatarUrl: string;

  @Expose()
  @Transform(({ obj }) => obj.receiver._id.toString())
  receiver: string;

  @Expose()
  type: string;

  @Expose()
  @ObjectId()
  linkToId: string;

  @Expose()
  content: string;

  @Expose()
  isRead: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
