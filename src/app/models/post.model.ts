export type PostCategory = 'win' | 'struggle' | 'humor' | 'tip' | 'question';

export interface PostReactions {
  fire: number;
  bulb: number;
  laugh: number;
  alien: number;
}

export interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorColor: string;
  authorEmoji: string;
  content: string;
  createdAt: Date;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorColor: string;
  authorEmoji: string;
  authorRole: string;
  content: string;
  category: PostCategory;
  reactions: PostReactions;
  userReacted: { [key: string]: boolean };
  comments: PostComment[];
  createdAt: Date;
  tags: string[];
}
