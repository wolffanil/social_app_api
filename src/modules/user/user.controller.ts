import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { TransformDTO } from 'src/shared/interceptors/transform-dto.interceptor';
import { ResponseUserDto } from './dto/response-user.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { Roles } from 'src/shared/decorators/role.decorator';
import { RoleGuard } from 'src/shared/guards/role.guard';
import { ParseObjectIdPipe } from 'src/shared/pipes/parse-object-id.pipe';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UploadMediaDto } from 'src/shared/globals/dtos';

@Controller('users')
@UseGuards(AuthGuard, RoleGuard)
@TransformDTO(ResponseUserDto)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async getAll(
    @Query('q') q: string,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('cursor') cursor: string,
  ) {
    return this.userService.findAll(q, limit, cursor);
  }

  @Get('profile')
  async getProfile(@CurrentUser() user: IUserPayload) {
    return this.userService.getCurrentUser(user);
  }

  @Get(':id')
  @Roles('user')
  async getById() {
    return true;
  }

  @Patch('upload-avatar')
  async uploadAvatar(
    @CurrentUser() user: IUserPayload,
    @Body() dto: UploadMediaDto,
  ) {
    return this.userService.uploadAvatar(user, dto);
  }

  @Patch('upload-cover')
  async uploadCoverPhoto(
    @CurrentUser() user: IUserPayload,
    @Body() dto: UploadMediaDto,
  ) {
    return this.userService.uploadCoverPhoto(user, dto);
  }

  @Patch(':id')
  @Roles('admin', 'user')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.userService.update(id, dto);
  }
}
