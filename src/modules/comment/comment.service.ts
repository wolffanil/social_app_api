import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CommentDocument, CommentSchemaName } from './schemas/comment.schema';
import { Model, Types } from 'mongoose';
import { CreateCommentDto } from './dto/create-comment.dto';
import { PostService } from '../post/post.service';
import { UserService } from '../user/user.service';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { transformDto } from 'src/shared/utils/transform-dto.utils';
import { ResponseCommentDto } from './dto/response-comment.dto';
import { CommentGateway } from './comment.gateway';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class CommentService {
  public constructor(
    @InjectModel(CommentSchemaName)
    private readonly commentModel: Model<CommentDocument>,
    private readonly postService: PostService,
    private readonly userService: UserService,
    private readonly notificationService: NotificationService,
    private readonly commentGateway: CommentGateway,
  ) {}

  async create(createCommentDto: CreateCommentDto, currentUser: IUserPayload) {
    const { postId, content, parentCommentId, replyToUserId } =
      createCommentDto;

    const post = await this.postService.getById(postId);

    let realParentCommentId: Types.ObjectId | null = null;
    let realReplyToUserId: Types.ObjectId | null = null;

    if (replyToUserId) {
      const replyToUser = await this.userService.findById(replyToUserId);
      realReplyToUserId = replyToUser._id;
    }

    if (parentCommentId) {
      const parentComment = await this.commentModel.findById(parentCommentId);

      if (!parentComment)
        throw new NotFoundException('Parent comment not found');

      realParentCommentId = parentComment.parent?._id
        ? parentComment.parent?._id
        : parentComment._id;
    }

    const comment = await this.commentModel.create({
      content,
      post: post._id,
      userComment: currentUser._id,
      parent: realParentCommentId,
      replyToUser: realReplyToUserId,
    });

    const populatedComment = await this.findOne(comment._id.toString());

    const responseComment = transformDto(ResponseCommentDto, populatedComment);

    this.commentGateway.handleCreateComment(
      post._id.toString(),
      responseComment,
    );

    const notificationContent = `${currentUser.name} has comment to your post`;

    await this.notificationService.create(
      currentUser._id,
      post.author._id.toString(),
      'comment',
      notificationContent,
      post._id.toString(),
    );

    return comment;
  }

  async getComments(postId: string) {
    const comments = await this.commentModel
      .find({ post: postId })
      .populate('userComment', '-password')
      .populate('replyToUser')
      .lean();

    const finalResult: any[] = [];

    for (const comment of comments) {
      if (!comment.parent) {
        finalResult.push({ ...comment, replies: [] });
      } else {
        const foundRootComment = finalResult.find(
          (c) => c._id.toString() === comment.parent?._id.toString(),
        );

        if (foundRootComment) {
          foundRootComment.replies.push(comment);
        }
      }
    }

    return finalResult;
  }

  async update(id: string, dto: UpdateCommentDto) {
    const comment = await this.commentModel.findByIdAndUpdate(
      id,
      { content: dto.content },
      { new: true },
    );

    if (!comment) throw new NotFoundException('comment not found');

    this.commentGateway.handleUpdateComment(
      id,
      comment.content,
      comment.updatedAt,
    );

    return comment;
  }

  async delete(id: string) {
    const comment = await this.commentModel.findByIdAndDelete(id);

    if (!comment) throw new NotFoundException('Comment not found');

    if (!comment.parent) {
      await this.commentModel.deleteMany({ parent: comment._id });
    }

    this.commentGateway.handleRemoveComment(
      id,
      comment?.parent ? comment.parent._id.toString() : null,
    );

    return;
  }

  async findOne(id: string) {
    const comment = await this.commentModel
      .findById(id)
      .populate('userComment')
      .populate('replyToUser');

    return comment;
  }
}
