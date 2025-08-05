import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from '../user/schemas/user.schema';
import { Model } from 'mongoose';
import { SignUpDto } from './dto/signUp.dto';
import { compare, hash } from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { SignInDto } from './dto/signIn.dto';

@Injectable()
export class AuthService {
  private readonly SALT: number = 10;

  public constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  public async create(data: SignUpDto) {
    const existUser = await this.userModel.findOne({ email: data.email });

    if (existUser) throw new ConflictException('User already exist');

    const hashedPassword = await hash(data.password, this.SALT);

    const { email, name } = data;

    const user = await this.userModel.create({
      email,
      name,
      password: hashedPassword,
    });

    const payload = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    const accessToken = await this.jwtService.signAsync(payload);

    return { user, accessToken };
  }

  public async signIn(dto: SignInDto) {
    const { email, password } = dto;

    const existUser = await this.userModel.findOne({ email });

    if (!existUser) throw new NotFoundException('Bad Credentials');

    const isMatchPassword = await compare(password, existUser.password);

    if (!isMatchPassword)
      throw new NotFoundException('Bad Credentials password');

    const payload = {
      _id: existUser._id,
      name: existUser.name,
      email: existUser.email,
      role: existUser.role,
    };
    const accessToken = await this.jwtService.signAsync(payload);

    return { user: existUser, accessToken };
  }
}
