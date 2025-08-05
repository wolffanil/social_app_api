import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from 'src/modules/auth/auth.module';
import { CloudinaryModule } from 'src/modules/cloudinary/cloudinary.module';
import { CommentModule } from 'src/modules/comment/comment.module';
import { ConversationModule } from 'src/modules/conversation/conversation.module';
import { FriendModule } from 'src/modules/friend/friend.module';
import { MessageModule } from 'src/modules/message/message.module';
import { NotificationModule } from 'src/modules/notification/notification.module';
import { PostModule } from 'src/modules/post/post.module';
import { ReactionModule } from 'src/modules/reaction/reaction.module';
import { ResourceModule } from 'src/modules/resource/resource.module';
import { UserModule } from 'src/modules/user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('MONGODB_URL'),
      }),
      inject: [ConfigService],
    }),
    UserModule,
    AuthModule,
    PostModule,
    ResourceModule,
    ReactionModule,
    CommentModule,
    FriendModule,
    ConversationModule,
    MessageModule,
    NotificationModule,
    CloudinaryModule,
  ],
})
export class AppModule {}
