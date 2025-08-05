import { IsNotEmpty } from 'class-validator';

export class DeleteMediaDto {
  @IsNotEmpty()
  public_id: string;
}
