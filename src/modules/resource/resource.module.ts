import { Global, Module } from '@nestjs/common';
import { ResourceService } from './resource.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Post, PostSchema } from '../post/schemas/post.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import {
  CommentSchema,
  CommentSchemaName,
} from '../comment/schemas/comment.schema';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: User.name, schema: UserSchema },
      { name: CommentSchemaName, schema: CommentSchema },
    ]),
  ],
  providers: [ResourceService],
  exports: [ResourceService],
})
export class ResourceModule {}
