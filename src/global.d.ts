interface IUserPayload {
  _id: string;
  name: string;
  email: string;
  role: IRole;
}

type IRole = 'user' | 'admin';
type IPrivacy = 'public' | 'private' | 'friends';
type IReactionType = 'like' | 'wow' | 'haha' | 'happy' | 'love' | 'angry';
type IFriendRequestStatus = 'pending' | 'reject' | 'accept';
type INotificationType = 'friend_request' | 'comment' | 'reaction';

declare namespace Express {
  export interface Request {
    currentUser: IUserPayload;
  }
}
