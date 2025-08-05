import { IsNotEmpty, IsOptional } from 'class-validator';
import { MediaType } from 'src/shared/globals/class';

export class UpdateConversationDto {
  @IsOptional()
  @IsNotEmpty()
  groupName: string;

  @IsOptional()
  groupAvatar: MediaType;
}
