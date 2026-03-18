import { Injectable, signal, computed } from '@angular/core';
import {
  Task,
  TaskStatus,
  TaskPriority,
  TaskCategory,
} from '../models/task.model';

const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    userId: 'user-1',
    title: 'Actually read those 47 browser tabs',
    description: '',
    status: 'todo',
    priority: 'low',
    category: 'learning',
    completed: false,
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: 't2',
    userId: 'user-1',
    title: 'Fix the CSS that "looked fine yesterday"',
    description: '',
    status: 'inprogress',
    priority: 'high',
    category: 'work',
    completed: false,
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: 't3',
    userId: 'user-1',
    title: 'Drink actual water (not just coffee)',
    description: 'Your kidneys are sending SOS signals',
    status: 'todo',
    priority: 'high',
    category: 'health',
    completed: false,
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: 't4',
    userId: 'user-1',
    title: 'Write unit tests (I know, I know...)',
    description: 'Future self will thank you. Maybe.',
    status: 'inprogress',
    priority: 'medium',
    category: 'work',
    completed: false,
    createdAt: new Date(Date.now() - 10800000),
  },
  {
    id: 't5',
    userId: 'user-1',
    title: 'Reply to emails from 3 weeks ago',
    description: 'They probably forgot anyway...right?',
    status: 'testing',
    priority: 'medium',
    category: 'work',
    completed: false,
    createdAt: new Date(Date.now() - 172800000),
  },
  {
    id: 't6',
    userId: 'user-1',
    title: 'Learn Rust (seriously this time)',
    description: '',
    status: 'done',
    priority: 'low',
    category: 'learning',
    completed: true,
    createdAt: new Date(Date.now() - 259200000),
    completedAt: new Date(),
  },
  {
    id: 't7',
    userId: 'user-1',
    title: 'Complete this epic workout routine',
    description: '10 minutes counts, right?',
    status: 'done',
    priority: 'medium',
    category: 'health',
    completed: true,
    createdAt: new Date(Date.now() - 345600000),
    completedAt: new Date(),
  },
];

const ENCOURAGEMENTS = [
  "You actually did it?! I'm shocked. Genuinely. 🤯",
  'Task DESTROYED. You monster. 💀',
  'POGGERS! One less thing to procrastinate on! 🎉',
  'Look at you being all productive. Show off. 🙄',
  'Your future self just sent a thank-you note. 📬',
  'Achievement unlocked: Actually Did A Thing 🏆',
  'Incredible. Simply incredible. Have a virtual cookie 🍪',
  'The task is dead. Long live the next task! 👑',
];

@Injectable({ providedIn: 'root' })
export class TaskService {
  private _tasks = signal<Task[]>(MOCK_TASKS);
  tasks = this._tasks.asReadonly();

  completedCount = computed(
    () => this._tasks().filter((t) => t.completed).length,
  );
  totalCount = computed(() => this._tasks().length);
  completionPercent = computed(() => {
    const total = this.totalCount();
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  });

  tasksByStatus(status: TaskStatus) {
    return computed(() => this._tasks().filter((t) => t.status === status));
  }

  getRandomEncouragement(): string {
    return ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
  }

  addTask(
    title: string,
    priority: TaskPriority,
    category: TaskCategory,
    userId: string,
  ): Task {
    const task: Task = {
      id: `t-${Date.now()}`,
      userId,
      title,
      description: '',
      status: 'todo',
      priority,
      category,
      completed: false,
      createdAt: new Date(),
    };
    this._tasks.update((tasks) => [task, ...tasks]);
    return task;
  }

  toggleComplete(taskId: string): string {
    let msg = '';
    this._tasks.update((tasks) =>
      tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nowComplete = !t.completed;
        if (nowComplete) msg = this.getRandomEncouragement();
        return {
          ...t,
          completed: nowComplete,
          status: nowComplete ? 'done' : 'todo',
          completedAt: nowComplete ? new Date() : undefined,
        };
      }),
    );
    return msg;
  }

  updateStatus(taskId: string, status: TaskStatus): void {
    this._tasks.update((tasks) =>
      tasks.map((t) => {
        if (t.id !== taskId) return t;
        const completed = status === 'done';
        return {
          ...t,
          status,
          completed,
          completedAt: completed ? new Date() : undefined,
        };
      }),
    );
  }

  deleteTask(taskId: string): void {
    this._tasks.update((tasks) => tasks.filter((t) => t.id !== taskId));
  }

  getByCategory(category: TaskCategory) {
    return computed(() => this._tasks().filter((t) => t.category === category));
  }
}
