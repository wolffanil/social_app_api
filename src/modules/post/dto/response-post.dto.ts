import { Expose, Transform, Type } from 'class-transformer';
import { PostDocument } from '../schemas/post.schema';
import { ObjectId } from 'src/shared/decorators/object-id.decorator';

class MediaType {
  @Expose()
  @Transform(({ obj }) =>
    obj?.public_id
      ? `https://res.cloudinary.com/${process.env.CLOUDINARY_NAME}/image/upload/v${obj.version}/${obj.display_name}.${obj.format}`
      : null,
  )
  url: string;

  @Expose()
  public_id: string;

  @Expose()
  version: number;

  @Expose()
  display_name: string;

  @Expose()
  format: string;

  @Expose()
  resource_type: string;
}

export class ResponsePostDto {
  @Expose()
  @ObjectId()
  _id: string;

  @Expose()
  content: string;

  @Expose()
  backgroundColor: string;

  @Expose()
  @Transform(({ obj }) => obj.reactionsCount)
  reactionsCount: Map<IReactionType, number>;

  @Expose()
  @Type(() => MediaType)
  mediaFiles: MediaType[];

  @Expose()
  privacy: IPrivacy;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  @Transform(({ obj }: { obj: PostDocument }) => obj?.author?._id)
  authorId: string;

  @Expose()
  @Transform(({ obj }: { obj: PostDocument }) => obj?.author?.name)
  authorName: string;

  @Expose()
  @Transform(({ obj }: { obj: PostDocument }) => obj?.author?.email)
  authorEmail: string;

  @Expose()
  myReaction: IReactionType;
}
