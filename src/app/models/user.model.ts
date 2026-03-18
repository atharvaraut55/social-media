export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  role: 'user' | 'developer' | 'both';
  avatarColor: string;
  avatarEmoji: string;
  postsCount: number;
  tasksCompleted: number;
  issuesSolved: number;
  streak: number;
  joinedAt: Date;
}
