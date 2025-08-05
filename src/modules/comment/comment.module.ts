import { Module } from '@nestjs/common';
import { CommentService } from './comment.service';
import { CommentController } from './comment.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { CommentSchema, CommentSchemaName } from './schemas/comment.schema';
import { PostModule } from '../post/post.module';
import { UserModule } from '../user/user.module';
import { CommentGateway } from './comment.gateway';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CommentSchemaName, schema: CommentSchema },
    ]),
    PostModule,
    UserModule,
  ],
  controllers: [CommentController],
  providers: [CommentService, CommentGateway],
})
export class CommentModule {}
