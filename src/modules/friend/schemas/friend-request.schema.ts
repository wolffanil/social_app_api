import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { UserDocument } from 'src/modules/user/schemas/user.schema';
import { FRIEND_REQUEST_STATUS } from 'src/shared/globals/constants';

export type FriendRequestDocument = HydratedDocument<FriendRequest>;

@Schema({ timestamps: true })
export class FriendRequest {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  sender: UserDocument;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  receiver: UserDocument;

  @Prop({ type: String, default: 'pending', enum: FRIEND_REQUEST_STATUS })
  status: IFriendRequestStatus;
}

export const FriendRequestSchemaName = FriendRequest.name;

export const FriendRequestSchema = SchemaFactory.createForClass(FriendRequest);
