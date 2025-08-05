import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { type Request } from 'express';
import { map, Observable } from 'rxjs';

export function TransformDTO<T>(dto: ClassConstructor<T>) {
  return UseInterceptors(new TransformDTOInterceptor(dto));
}

@Injectable()
export class TransformDTOInterceptor<T> implements NestInterceptor {
  constructor(private readonly dtoClass: ClassConstructor<T>) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();

    const isAuth = request.path.includes('auth');

    return next.handle().pipe(
      map((data) => {
        if (isAuth) {
          const { accessToken, user } = data;

          return {
            message: 'success',
            data: plainToInstance(this.dtoClass, user, {
              excludeExtraneousValues: true,
            }),
            accessToken,
          };
        }

        if (
          data != null &&
          typeof data === 'object' &&
          Object?.prototype?.hasOwnProperty?.call(data, 'hasNextPage')
        ) {
          const { items, hasNextPage, cursor } = data;

          return {
            message: 'success',
            data: plainToInstance(this.dtoClass, items, {
              excludeExtraneousValues: true,
            }),
            hasNextPage,
            cursor,
          };
        }

        return {
          message: 'success',
          data: plainToInstance(this.dtoClass, data, {
            excludeExtraneousValues: true,
          }),
        };
      }),
    );
  }
}
