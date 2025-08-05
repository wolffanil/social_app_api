import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/role.decorator';
import { type Request } from 'express';
import { ResourceService } from 'src/modules/resource/resource.service';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly resourceService: ResourceService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const resourceType = this.extractResource(request.path);

    if (!resourceType) throw new NotFoundException('Resource type not found');

    const currentUser = request.currentUser;

    const requiredRoles = this.reflector.get(
      ROLES_KEY,
      context.getHandler(),
    ) as IRole[];

    if (!requiredRoles || requiredRoles.length === 0) return true;

    if (requiredRoles.includes('admin') && currentUser.role === 'admin')
      return true;

    if (requiredRoles.includes('user') && currentUser.role === 'user') {
      const userId = currentUser._id;
      const resourceId = request.params.id;

      const resourceIdOfUser = await this.resourceService.getResource(
        resourceType,
        resourceId,
      );

      if (userId === resourceIdOfUser) return true;
      throw new ForbiddenException('You can not perform this action');
    }

    throw new ForbiddenException('You can not perform this action');
  }

  private extractResource(path: string): string | null {
    const paths = path.split('/');

    if (paths.length > 3) {
      return paths[3];
    }

    return null;
  }
}
