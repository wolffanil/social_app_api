import { IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCommentDto {
  @IsNotEmpty()
  @IsMongoId()
  postId: string;

  @IsOptional()
  @IsMongoId()
  parentCommentId: string | null;

  @IsOptional()
  @IsMongoId()
  replyToUserId: string | null;

  @IsNotEmpty()
  @IsString()
  content: string;
}
