import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from './schemas/post.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { DeleteMediaDto } from './dto/delete-media.dto';
import { AddReactionDto } from './dto/add-reaction.dto';
import { ReactionService } from '../reaction/reaction.service';
import { RemoveReactionDto } from './dto/remove-reaction.dto';
import { UploadMediaDto } from 'src/shared/globals/dtos';
import { PostGateway } from './post.gateway';
import { plainToInstance } from 'class-transformer';
import { ResponsePostDto } from './dto/response-post.dto';
import { NotificationService } from '../notification/notification.service';
import { UserService } from '../user/user.service';

@Injectable()
export class PostService {
  public constructor(
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    private readonly reactionService: ReactionService,
    private readonly notificationService: NotificationService,
    private readonly userService: UserService,
    private readonly postGateway: PostGateway,
  ) {}

  async create(dto: CreatePostDto, currentUser: IUserPayload) {
    const post = await this.postModel.create({
      ...dto,
      author: currentUser._id,
    });

    const responsePost = plainToInstance(ResponsePostDto, post, {
      excludeExtraneousValues: true,
    });

    this.postGateway.handleCreatePost(responsePost);

    return post;
  }

  async getAll(limit: number, cursor: string, currentUser: IUserPayload) {
    const user = await this.userService.findById(currentUser._id);
    const friendsOfAuthorIds = user.friends.map((fr) => fr._id.toString());

    const query: Record<string, object> = {
      $or: [
        { privacy: 'public' },
        { privacy: 'friends', author: { $in: friendsOfAuthorIds } },
        { privacy: 'private', author: currentUser._id },
      ],
    };

    if (cursor) {
      query.createdAt = { $lt: new Date(cursor) };
    }

    const posts = await this.postModel
      .find(query)
      .populate('author', '_id name email')
      .sort({ createdAt: -1 })
      .limit(limit + 1)
      .lean();

    const hasNextPage = posts.length > limit;
    // const items = hasNextPage ? posts.slice(0, limit) : posts;
    const items = hasNextPage ? posts.slice(0, -1) : posts;

    const postsWithReaction = await Promise.all(
      posts.map(async (post) => {
        const myReaction = await this.reactionService.findExisting(
          post._id.toString(),
          currentUser._id,
        );

        return { ...post, myReaction: myReaction?.type };
      }),
    );

    // return posts;

    return {
      items: postsWithReaction,
      hasNextPage,
      cursor: hasNextPage ? items[items.length - 1].createdAt : null,
    };
  }

  async getById(id: string) {
    const post = await this.postModel.findById(id);

    if (!post) throw new NotFoundException('Post not found');

    return post;
  }

  async getByIdWithMyReaction(id: string, currentUser: IUserPayload) {
    const post = await this.postModel.findById(id).lean();

    if (!post) throw new NotFoundException('Post not found');

    const myReaction = await this.reactionService.findExisting(
      post._id.toString(),
      currentUser._id,
    );

    return { ...post, myReaction: myReaction?.type };
  }

  async update(id: string, dto: UpdatePostDto) {
    const post = await this.postModel.findByIdAndUpdate(id, dto, { new: true });

    if (!post) throw new NotFoundException('Post not found');

    this.postGateway.handleUpdatePost({
      postId: id,
      backgroundColor: post.backgroundColor,
      content: post.content,
      privacy: post.privacy,
    });

    return post;
  }

  async delete(id: string) {
    const post = await this.postModel.findByIdAndDelete(id);

    if (!post) throw new NotFoundException('Post not found');

    this.postGateway.handleDeletePost(id);
  }

  async uploadMedia(id: string, uploadMediaDto: UploadMediaDto[]) {
    const post = await this.postModel.findById(id);

    if (!post) throw new NotFoundException('Post not found');

    uploadMediaDto.forEach((media) => {
      post.mediaFiles.push(media);
    });

    await post.save();

    this.postGateway.handleUploadMedia(id, uploadMediaDto);

    return;
  }

  async deleteMedia(id: string, deleteMediaDto: DeleteMediaDto) {
    const post = await this.postModel.findById(id);

    if (!post) throw new NotFoundException('Post not found');

    post.mediaFiles = post.mediaFiles.filter(
      (media) => media.public_id !== deleteMediaDto.public_id,
    );

    await post.save();

    this.postGateway.handleRemoveMedia(id, deleteMediaDto.public_id);

    return;
  }

  async addReaction(dto: AddReactionDto, currentUser: IUserPayload) {
    const { postId, type } = dto;

    const post = await this.getById(postId);

    const existingReaction = await this.reactionService.findExisting(
      postId,
      currentUser._id,
    );

    let oldReactionType: IReactionType | null = null;

    if (existingReaction) {
      if (type === existingReaction.type) return;

      await this.reactionService.update(existingReaction._id.toString(), type);

      oldReactionType = existingReaction.type;
    } else {
      await this.reactionService.create(dto, currentUser);
    }

    const reactionCounts = post.reactionsCount;

    if (oldReactionType) {
      const value = reactionCounts.get(oldReactionType) || 0;
      reactionCounts.set(oldReactionType, value > 0 ? value - 1 : 0);
    }

    const value = reactionCounts.get(type) || 0;
    reactionCounts.set(type, value + 1);

    post.reactionsCount = reactionCounts;

    await post.save();

    const responsePost = plainToInstance(ResponsePostDto, post, {
      excludeExtraneousValues: true,
    });

    this.postGateway.handleAddReaction(responsePost);

    const notificationContent = `${currentUser.name} has react ${type} to your post`;

    await this.notificationService.create(
      currentUser._id,
      post.author._id.toString(),
      'reaction',
      notificationContent,
      post._id.toString(),
    );
    return;
  }

  async removeReaction(dto: RemoveReactionDto, currentUser: IUserPayload) {
    const { postId } = dto;

    const post = await this.getById(postId);

    const existingReaction = await this.reactionService.findExisting(
      postId,
      currentUser._id,
    );

    if (!existingReaction) return;

    await this.reactionService.remove(existingReaction._id.toString());

    const savedPost = await this.postModel.findByIdAndUpdate(
      post._id,
      {
        $inc: { [`reactionsCount.${existingReaction.type}`]: -1 },
      },
      { new: true },
    );

    const responsePost = plainToInstance(ResponsePostDto, savedPost, {
      excludeExtraneousValues: true,
    });

    this.postGateway.handleRemoveReaction(responsePost);

    return;
  }

  async findOneWithReaction(id: string) {
    return await this.reactionService.findPostReaction(id);
  }
}
