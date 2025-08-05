import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { UserDocument } from 'src/modules/user/schemas/user.schema';
import { NOTIFICATION_TYPE } from 'src/shared/globals/constants';

export type NotificationDocument = HydratedDocument<Notification>;

@Schema({ timestamps: true })
export class Notification {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  sender: UserDocument;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  receiver: UserDocument;

  @Prop({ enum: NOTIFICATION_TYPE })
  type: INotificationType;

  @Prop({ type: String })
  content: string;

  @Prop({ default: false })
  isRead: boolean;

  @Prop({ type: mongoose.Schema.Types.ObjectId })
  linkToId: mongoose.Schema.Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

export const NotificationSchemaName = Notification.name;

export const NotificationSchema = SchemaFactory.createForClass(Notification);
