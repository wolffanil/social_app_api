import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { User, UserDocument } from 'src/modules/user/schemas/user.schema';
import { MediaType } from 'src/shared/globals/class';

export type PostDocument = HydratedDocument<Post>;

@Schema({
  timestamps: true,
})
export class Post {
  @Prop()
  content: string;

  @Prop({ default: '#fff' })
  backgroundColor: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name })
  author: UserDocument;

  @Prop({ default: [] })
  mediaFiles: MediaType[];

  @Prop({ enum: ['public', 'private', 'friends'], default: 'public' })
  privacy: IPrivacy;

  @Prop({ default: {} })
  reactionsCount: Map<IReactionType, number>;

  createdAt: Date;
  updatedAt: Date;
}

export const PostSchema = SchemaFactory.createForClass(Post);
