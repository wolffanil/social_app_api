import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ResponseRequestFriendDto } from './dto/response-request-friend.dto';

@WebSocketGateway({ cors: { origin: '*' } })
export class FriendGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('join_room')
  async handleEvent(
    @MessageBody() userId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(userId);
  }

  handleSendFriendRequest(receiverId: string, data: ResponseRequestFriendDto) {
    this.server.to(receiverId).emit('send_friend_request', data);
  }

  handleAcceptRequest(data: {
    friendRequestId: string;
    _id: string;
    name: string;
    avatar: string;
  }) {
    this.server.to(data._id).emit('accept_friend_request', data);
  }

  handleRejectRequest(senderId: string, friendRequestId: string) {
    this.server.to(senderId).emit('reject_friend_request', friendRequestId);
  }

  handleCancelRequest(
    receiverId: string,
    senderId: string,
    friendRequestId: string,
  ) {
    this.server
      .to(receiverId)
      .emit('cancel_friend_request', { senderId, friendRequestId });
  }
}
