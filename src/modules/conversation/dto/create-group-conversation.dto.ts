import { IsArray, IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';
import { MediaType } from 'src/shared/globals/class';

export class CreateGroupConversation {
  @IsArray()
  @IsMongoId({ each: true })
  participantIds: string;

  @IsNotEmpty()
  groupName: string;

  @IsOptional()
  groupAvatar: MediaType;
}
