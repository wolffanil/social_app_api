import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { ConversationDocument } from 'src/modules/conversation/schemas/conversation.schema';
import { UserDocument } from 'src/modules/user/schemas/user.schema';
import { MediaType } from 'src/shared/globals/class';

export type MessageDocument = HydratedDocument<Message>;

@Schema({ timestamps: true })
export class Message {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Conversation' })
  conversation: ConversationDocument;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  sender: UserDocument;

  @Prop({ type: String })
  text: string;

  @Prop()
  mediaFiles?: MediaType[];

  @Prop({ type: Boolean, default: false })
  isDelete: boolean;

  @Prop({ type: [mongoose.Schema.Types.ObjectId], ref: 'User' })
  seenBy: UserDocument[];

  createdAt: Date;
  updatedAt: Date;
}

export const MessageSchemaName = Message.name;

export const MessageSchema = SchemaFactory.createForClass(Message);
