import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Model } from 'mongoose';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UploadMediaDto } from 'src/shared/globals/dtos';

@Injectable()
export class UserService {
  public constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findById(id: string) {
    const user = await this.userModel.findById(id);

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  async findAll(q: string, limit: number, cursor: string) {
    // const query: Record<string, any> = { isActive: true };
    const query: Record<string, any> = {};

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ];
    }

    if (cursor) {
      query.email = { $gt: cursor };
    }

    const users = await this.userModel
      .find(query)
      .sort({ email: 1 })
      .limit(limit + 1)
      .lean();

    const hasNextPage = users.length > limit;
    const items = hasNextPage ? users.slice(0, -1) : users;

    return {
      items,
      hasNextPage,
      cursor: hasNextPage ? items[items.length - 1].email : null,
    };
  }

  async getCurrentUser(payload: IUserPayload) {
    const user = await this.userModel.findById(payload._id);

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  async update(id: string, dto: UpdateProfileDto) {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      { ...dto },
      { new: true },
    );

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  async uploadAvatar(currentUser: IUserPayload, avatar: UploadMediaDto) {
    const user = await this.userModel.findByIdAndUpdate(
      currentUser._id,
      { avatar },
      { new: true },
    );

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  async uploadCoverPhoto(
    currentUser: IUserPayload,
    coverPhoto: UploadMediaDto,
  ) {
    const user = await this.userModel.findByIdAndUpdate(
      currentUser._id,
      { coverPhoto },
      { new: true },
    );

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  async addFriend(userId: string, friendId: string) {
    return this.userModel.findByIdAndUpdate(userId, {
      $addToSet: { friends: friendId },
    });
  }

  async getFriends(userId: string) {
    const user = await this.userModel.findById(userId).populate('friends');

    if (!user) throw new NotFoundException('User not found');

    return user.friends;
  }
}
