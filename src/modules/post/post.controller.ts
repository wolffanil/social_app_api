import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PostService } from './post.service';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { RoleGuard } from 'src/shared/guards/role.guard';
import { Roles } from 'src/shared/decorators/role.decorator';
import { CreatePostDto } from './dto/create-post.dto';
import { TransformDTO } from 'src/shared/interceptors/transform-dto.interceptor';
import { ResponsePostDto } from './dto/response-post.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { UpdatePostDto } from './dto/update-post.dto';
import { ParseObjectIdPipe } from 'src/shared/pipes/parse-object-id.pipe';
import { DeleteMediaDto } from './dto/delete-media.dto';
import { AddReactionDto } from './dto/add-reaction.dto';
import { RemoveReactionDto } from './dto/remove-reaction.dto';
import { UploadMediaDto } from 'src/shared/globals/dtos';
import { ResponsePostReactionDto } from './dto/response-post-reaction.dto';

@Controller('posts')
@UseGuards(AuthGuard, RoleGuard)
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post()
  @TransformDTO(ResponsePostDto)
  async create(
    @Body() dto: CreatePostDto,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.postService.create(dto, currentUser);
  }

  @Post('reaction')
  @TransformDTO(ResponsePostDto)
  async addReaction(
    @Body() dto: AddReactionDto,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.postService.addReaction(dto, currentUser);
  }

  @Get()
  @TransformDTO(ResponsePostDto)
  async getAll(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('cursor') cursor: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.postService.getAll(limit, cursor, currentUser);
  }

  @Get(':id')
  @TransformDTO(ResponsePostDto)
  async getById(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.postService.getByIdWithMyReaction(id, currentUser);
  }

  @Get(':id/reaction')
  @TransformDTO(ResponsePostReactionDto)
  async getReaction(@Param('id', ParseObjectIdPipe) id: string) {
    return this.postService.findOneWithReaction(id);
  }

  @Patch(':id/upload')
  @TransformDTO(ResponsePostDto)
  async uploadMedia(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UploadMediaDto[],
  ) {
    return this.postService.uploadMedia(id, dto);
  }

  @Patch(':id')
  @Roles('admin', 'user')
  @TransformDTO(ResponsePostDto)
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postService.update(id, dto);
  }

  @Delete('reaction')
  @TransformDTO(ResponsePostDto)
  async removeReaction(
    @Body() dto: RemoveReactionDto,
    @CurrentUser() currentUser: IUserPayload,
  ) {
    return this.postService.removeReaction(dto, currentUser);
  }

  @Delete(':id/upload')
  @TransformDTO(ResponsePostDto)
  async deleteMedia(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: DeleteMediaDto,
  ) {
    return this.postService.deleteMedia(id, dto);
  }

  @Delete(':id')
  @TransformDTO(ResponsePostDto)
  async delete(@Param('id', ParseObjectIdPipe) id: string) {
    return this.postService.delete(id);
  }
}
