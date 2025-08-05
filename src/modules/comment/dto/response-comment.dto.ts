import { Expose, Transform, Type } from 'class-transformer';
import { ObjectId } from 'src/shared/decorators/object-id.decorator';

export class ResponseCommentDto {
  @Expose()
  @ObjectId()
  _id: string;

  @Expose()
  @ObjectId()
  @Transform(({ obj }) => obj.post)
  post: string;

  @Expose()
  @ObjectId()
  @Transform(({ obj }) => (obj?.parent ? obj?.parent : null))
  parent: string;

  @Expose()
  @Transform(({ obj }) => obj?.userComment?._id)
  userCommentId: string;

  @Expose()
  @Transform(({ obj }) => obj?.userComment?.name)
  userCommentName: string;

  @Expose()
  @Transform(({ obj }) => obj?.replyToUser?._id)
  replyToUserId: string;

  @Expose()
  @Transform(({ obj }) => obj?.replyToUser?.name)
  replyToUserName: string;

  @Expose()
  content: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  @Type(() => ResponseCommentDto)
  replies: ResponseCommentDto[];
}
