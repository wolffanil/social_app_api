import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { Post, PostDocument } from 'src/modules/post/schemas/post.schema';
import { User, UserDocument } from 'src/modules/user/schemas/user.schema';
import { REACTION_TYPES } from 'src/shared/globals/constants';

export type ReactionDocument = HydratedDocument<Reaction>;

@Schema({ timestamps: true })
export class Reaction {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: Post.name })
  post: PostDocument;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name })
  user: UserDocument;

  @Prop({
    enum: REACTION_TYPES,
    default: 'like',
  })
  type: IReactionType;
}

export const ReactionModelName = Reaction.name;

export const ReactionSchema = SchemaFactory.createForClass(Reaction);
