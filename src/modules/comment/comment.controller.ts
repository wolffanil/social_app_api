import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { ParseObjectIdPipe } from 'src/shared/pipes/parse-object-id.pipe';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { TransformDTO } from 'src/shared/interceptors/transform-dto.interceptor';
import { ResponseCommentDto } from './dto/response-comment.dto';
import { RoleGuard } from 'src/shared/guards/role.guard';
import { Roles } from 'src/shared/decorators/role.decorator';

@Controller('comments')
@UseGuards(AuthGuard, RoleGuard)
@TransformDTO(ResponseCommentDto)
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post()
  async create(
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: IUserPayload,
  ) {
    return this.commentService.create(dto, user);
  }

  @Get('post/:postId')
  async getComments(@Param('postId') postId: string) {
    return this.commentService.getComments(postId);
  }

  @Patch(':id')
  @Roles('admin', 'user')
  async updateComment(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateCommentDto,
  ) {
    return this.commentService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles('admin', 'user')
  async deleteComment(@Param('id', ParseObjectIdPipe) id: string) {
    return this.commentService.delete(id);
  }
}
