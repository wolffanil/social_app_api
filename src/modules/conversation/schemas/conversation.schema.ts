import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { MessageDocument } from 'src/modules/message/schema/message.schema';
import { UserDocument } from 'src/modules/user/schemas/user.schema';
import { MediaType } from 'src/shared/globals/class';

export type ConversationDocument = HydratedDocument<Conversation>;

@Schema({ timestamps: true })
export class Conversation {
  @Prop({ type: [mongoose.Schema.Types.ObjectId], ref: 'User' })
  participants: UserDocument[];

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  groupOwner?: UserDocument;

  @Prop({ type: Boolean, default: false })
  isGroup: boolean;

  @Prop()
  groupAvatar?: MediaType;

  @Prop()
  groupName?: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Message' })
  lastMessage?: MessageDocument;

  updatedAt: Date;
  createdAt: Date;
}

export const ConversationSchemaName = Conversation.name;

export const ConversationSchema = SchemaFactory.createForClass(Conversation);
