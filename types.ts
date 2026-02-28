
export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  friends: string[]; // array of user IDs
}

export interface VoteOption {
  id: string;
  imageUrl: string;
  voteCount: number;
  description?: string;
}

export interface Poll {
  id: string;
  creatorId: string;
  title: string;
  description?: string;
  options: VoteOption[];
  createdAt: number;
  aiCritique?: string;
  voterIds: string[]; // IDs of users who have voted
  userVotes?: Record<string, string>; // Mapping of userId to optionId
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
}

export interface AppState {
  currentUser: User | null;
  polls: Poll[];
  users: User[];
  messages: Record<string, Message[]>; // Key is "user1Id-user2Id" (sorted)
}
