import { IsNumber, IsString } from 'class-validator';

export class UploadMediaDto {
  @IsNumber()
  version: number;

  @IsString()
  display_name: string;

  @IsString()
  public_id: string;

  @IsString()
  format: string;

  @IsString()
  resource_type: string;
}
