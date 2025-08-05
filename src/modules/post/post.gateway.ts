import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { ResponsePostDto } from './dto/response-post.dto';
import { UploadMediaDto } from 'src/shared/globals/dtos';

@WebSocketGateway({ cors: { origin: '*' } })
export class PostGateway {
  @WebSocketServer()
  server: Server;

  handleCreatePost(data: ResponsePostDto) {
    this.server.emit('post_created', data);
  }

  handleUpdatePost(data: {
    postId: string;
    backgroundColor: string;
    content: string;
    privacy: IPrivacy;
  }) {
    this.server.emit('post_updated', data);
  }

  handleDeletePost(postId: string) {
    this.server.emit('post_deleted', postId);
  }

  handleUploadMedia(postId: string, uploadMediaDtos: UploadMediaDto[]) {
    this.server.emit('post_upload_media', {
      postId,
      mediaFiles: uploadMediaDtos,
    });
  }

  handleRemoveMedia(postId: string, mediaId: string) {
    this.server.emit('post_remove_media', {
      postId,
      mediaId,
    });
  }

  handleAddReaction(post: ResponsePostDto) {
    this.server.emit('post_add_reaction', post);
  }

  handleRemoveReaction(post: ResponsePostDto) {
    this.server.emit('post_remove_reaction', post);
  }
}
