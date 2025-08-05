import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from '../user/schemas/user.schema';
import { Model } from 'mongoose';
import { Post, PostDocument } from '../post/schemas/post.schema';
import {
  CommentDocument,
  CommentSchemaName,
} from '../comment/schemas/comment.schema';

@Injectable()
export class ResourceService {
  public constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    @InjectModel(CommentSchemaName)
    private readonly commentModel: Model<CommentDocument>,
  ) {}

  async getResource(resourceType: string, resourceId: string) {
    switch (resourceType) {
      case 'users': {
        const user = await this.userModel.findById(resourceId);
        if (!user) throw new NotFoundException('User not found');
        return user._id.toString();
      }
      case 'posts': {
        const post = await this.postModel.findById(resourceId);
        if (!post) throw new NotFoundException('Post not found');

        return post.author._id.toString();
      }
      case 'comments': {
        const comment = await this.commentModel.findById(resourceId);
        if (!comment) throw new NotFoundException('Post not found');

        return comment.userComment._id.toString();
      }
      default:
        throw new Error('resource not found');
    }
  }
}
