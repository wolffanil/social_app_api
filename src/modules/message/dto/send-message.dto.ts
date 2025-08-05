import { IsNotEmpty, IsOptional } from 'class-validator';
import { MediaType } from 'src/shared/globals/class';

export class SendMessageDto {
  @IsNotEmpty()
  text: string;

  @IsOptional()
  mediaFiles?: MediaType[];
}
