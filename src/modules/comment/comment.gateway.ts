import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { ResponseCommentDto } from './dto/response-comment.dto';

@WebSocketGateway({ cors: { origin: '*' } })
export class CommentGateway {
  @WebSocketServer()
  server: Server;

  handleCreateComment(postId: string, comment: ResponseCommentDto) {
    this.server.emit('comment_created', { postId, comment });
  }

  handleUpdateComment(commentId: string, content: string, updatedAt: Date) {
    this.server.emit('comment_updated', { commentId, content, updatedAt });
  }

  handleRemoveComment(commentId: string, parentId: string | null) {
    this.server.emit('comment_delete', { commentId, parentId });
  }
}
