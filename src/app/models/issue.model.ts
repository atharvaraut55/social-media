export type IssueStatus = 'open' | 'inprogress' | 'solved';
export type IssueTag =
  | 'bug'
  | 'feature'
  | 'help'
  | 'question'
  | 'discussion'
  | 'urgent';

export interface IssueComment {
  id: string;
  authorId: string;
  authorName: string;
  authorColor: string;
  authorEmoji: string;
  content: string;
  codeSnippet?: string;
  isAnswer: boolean;
  createdAt: Date;
  upvotes: number;
  userUpvoted: boolean;
}

export interface Issue {
  id: string;
  authorId: string;
  authorName: string;
  authorColor: string;
  authorEmoji: string;
  title: string;
  description: string;
  codeSnippet?: string;
  language?: string;
  tags: IssueTag[];
  status: IssueStatus;
  comments: IssueComment[];
  upvotes: number;
  userUpvoted: boolean;
  createdAt: Date;
  solvedAt?: Date;
}
