import { IsMongoId, IsNotEmpty } from 'class-validator';

export class CreatePrivateConversation {
  @IsNotEmpty()
  @IsMongoId()
  participantId: string;
}
