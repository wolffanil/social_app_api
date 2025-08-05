import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { type Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const token = request.headers.authorization;

    if (!token) throw new UnauthorizedException();

    const accessToken = token.split(' ')[1];

    try {
      const decoded = await this.jwtService.verifyAsync(accessToken);

      if (!decoded) throw new UnauthorizedException();

      const user = {
        email: decoded.email,
        name: decoded.name,
        _id: decoded._id,
        role: decoded.role,
      } as IUserPayload;

      request.currentUser = user;
    } catch {
      throw new UnauthorizedException();
    }

    return true;
  }
}
