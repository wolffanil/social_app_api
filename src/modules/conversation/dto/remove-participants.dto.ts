import { PartialType } from '@nestjs/mapped-types';
import { AddParticipantsDto } from './add-participants.dto';

export class RemoveParticipantsDto extends PartialType(AddParticipantsDto) {}
