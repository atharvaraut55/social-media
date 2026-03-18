export type TaskStatus = 'todo' | 'inprogress' | 'testing' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskCategory =
  | 'work'
  | 'personal'
  | 'health'
  | 'learning'
  | 'other';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  completed: boolean;
  createdAt: Date;
  completedAt?: Date;
}
