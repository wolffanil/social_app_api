import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

@Injectable()
export class ParseObjectIdPipe implements PipeTransform {
  transform(value: String) {
    if (!isValidObjectId(value)) {
      throw new BadRequestException(`The object id: ${value} invalid`);
    }

    return value;
  }
}
