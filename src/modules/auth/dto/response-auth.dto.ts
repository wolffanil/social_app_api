import { Expose } from 'class-transformer';
import { ObjectId } from 'src/shared/decorators/object-id.decorator';

export class ResponseAuthDto {
  @Expose()
  @ObjectId()
  _id: string;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  role: string;
}
