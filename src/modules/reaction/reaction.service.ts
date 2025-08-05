import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ReactionDocument, ReactionModelName } from './schemas/reaction.schema';
import { Model } from 'mongoose';
import { AddReactionDto } from '../post/dto/add-reaction.dto';

@Injectable()
export class ReactionService {
  public constructor(
    @InjectModel(ReactionModelName)
    private readonly reactionModel: Model<ReactionDocument>,
  ) {}

  async findExisting(postId: string, userId: string) {
    return await this.reactionModel.findOne({ post: postId, user: userId });
  }

  async update(id: string, type: IReactionType) {
    const reaction = await this.reactionModel.findByIdAndUpdate(
      id,
      { type },
      { new: true },
    );

    if (!reaction) throw new NotFoundException('Reaction not found');

    return reaction;
  }

  async create(dto: AddReactionDto, currentUser: IUserPayload) {
    await this.reactionModel.create({
      post: dto.postId,
      type: dto.type,
      user: currentUser._id,
    });

    return;
  }

  async remove(id: string) {
    const reaction = await this.reactionModel.findByIdAndDelete(id);

    if (!reaction) throw new NotFoundException('Reaction not found');

    return;
  }

  async findPostReaction(postId: string) {
    return await this.reactionModel
      .find({ post: postId })
      .populate('user', '_id name avatar');
  }
}
