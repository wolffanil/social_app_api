import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { type Request } from 'express';

export const CurrentUser = createParamDecorator(
  (data: keyof IUserPayload, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request>();

    const user = request.currentUser;

    return data ? user[data] : user;
  },
);
