import { Injectable, signal } from '@angular/core';
import {
  Post,
  PostCategory,
  PostComment,
  PostReactions,
} from '../models/post.model';

const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    authorId: 'user-2',
    authorName: 'stackOverflowSurvivor',
    authorColor: '#22c55e',
    authorEmoji: '🧑‍🔬',
    authorRole: 'developer',
    content:
      "Just fixed a bug that took me 3 days. The culprit? A missing semicolon. I'm going to bed. Goodbye cruel world. 😭",
    category: 'struggle',
    reactions: { fire: 142, bulb: 23, laugh: 89, alien: 15 },
    userReacted: {},
    comments: [
      {
        id: 'c1-1',
        authorId: 'user-7',
        authorName: 'css_wizard_99',
        authorColor: '#ec4899',
        authorEmoji: '🧙',
        content:
          'A SEMICOLON?! 💀 I feel your pain bro. Last week it was a missing comma in my JSON.',
        createdAt: new Date(Date.now() - 3000000),
      },
      {
        id: 'c1-2',
        authorId: 'user-4',
        authorName: 'git_blame_everyone',
        authorColor: '#f59e0b',
        authorEmoji: '🤠',
        content: 'This is why I have lint rules. And therapy.',
        createdAt: new Date(Date.now() - 1800000),
      },
      {
        id: 'c1-3',
        authorId: 'user-3',
        authorName: 'morningRoutineQueen',
        authorColor: '#ec4899',
        authorEmoji: '👸',
        content: 'Sleep well, brave soldier 🫡',
        createdAt: new Date(Date.now() - 900000),
      },
    ],
    createdAt: new Date(Date.now() - 3600000),
    tags: ['debugging', 'semicolons', 'sendhelp'],
  },
  {
    id: 'p2',
    authorId: 'user-3',
    authorName: 'morningRoutineQueen',
    authorColor: '#ec4899',
    authorEmoji: '👸',
    authorRole: 'user',
    content:
      'Day 7 of waking up at 5am! Completed my workout, read for 30 mins, and finished 2 tasks before 8am. I feel SUPERHUMAN. Also possibly hallucinating from sleep deprivation. Worth it? Absolutely. 💪',
    category: 'win',
    reactions: { fire: 201, bulb: 78, laugh: 45, alien: 8 },
    userReacted: {},
    comments: [
      {
        id: 'c2-1',
        authorId: 'user-5',
        authorName: 'focusModeActivated',
        authorColor: '#3b82f6',
        authorEmoji: '🧘',
        content: 'Day 7?! I can barely do Day 1 without snoozing 4 times 😭',
        createdAt: new Date(Date.now() - 5400000),
      },
      {
        id: 'c2-2',
        authorId: 'user-6',
        authorName: 'typescript_evangelist',
        authorColor: '#06b6d4',
        authorEmoji: '🤓',
        content:
          'The hallucinating part is just your body switching to turbo mode. Totally normal.',
        createdAt: new Date(Date.now() - 3600000),
      },
    ],
    createdAt: new Date(Date.now() - 7200000),
    tags: ['5amclub', 'productivity', 'winning'],
  },
  {
    id: 'p3',
    authorId: 'user-4',
    authorName: 'git_blame_everyone',
    authorColor: '#f59e0b',
    authorEmoji: '🤠',
    authorRole: 'developer',
    content:
      '💡 TIP: Comment your code like the next developer is a serial killer who knows where you live. Trust me on this one. #LearnedTheHardWay',
    category: 'tip',
    reactions: { fire: 312, bulb: 156, laugh: 203, alien: 42 },
    userReacted: {},
    comments: [
      {
        id: 'c3-1',
        authorId: 'user-2',
        authorName: 'stackOverflowSurvivor',
        authorColor: '#22c55e',
        authorEmoji: '🧑‍🔬',
        content:
          '"The serial killer" is just senior you reviewing your 3-month-old code 😂',
        createdAt: new Date(Date.now() - 8000000),
      },
      {
        id: 'c3-2',
        authorId: 'user-8',
        authorName: 'junior_dev_energy',
        authorColor: '#7c5af3',
        authorEmoji: '🐣',
        content: 'Saving this post forever. Printing it. Framing it.',
        createdAt: new Date(Date.now() - 7000000),
      },
    ],
    createdAt: new Date(Date.now() - 10800000),
    tags: ['coding', 'tips', 'darkhumor'],
  },
  {
    id: 'p4',
    authorId: 'user-5',
    authorName: 'focusModeActivated',
    authorColor: '#3b82f6',
    authorEmoji: '🧘',
    authorRole: 'user',
    content:
      'Finished my entire To-Do list today. ALL OF IT. I have never felt more powerful. I am invincible. Nothing can stop — oh the new iPhone dropped. See you next week apparently. 📱',
    category: 'humor',
    reactions: { fire: 87, bulb: 12, laugh: 334, alien: 19 },
    userReacted: {},
    comments: [
      {
        id: 'c4-1',
        authorId: 'user-3',
        authorName: 'morningRoutineQueen',
        authorColor: '#ec4899',
        authorEmoji: '👸',
        content: 'THE ACCURACY. I felt this in my soul. 💀',
        createdAt: new Date(Date.now() - 12000000),
      },
    ],
    createdAt: new Date(Date.now() - 14400000),
    tags: ['focus', 'distraction', 'wehavebeenhere'],
  },
  {
    id: 'p5',
    authorId: 'user-6',
    authorName: 'typescript_evangelist',
    authorColor: '#06b6d4',
    authorEmoji: '🤓',
    authorRole: 'developer',
    content:
      'Refactored 2000 lines of any-typed JS to TypeScript today. The compiler hates me. I hate the compiler. We have formed a beautiful relationship built entirely on mutual suffering. It works now btw.',
    category: 'win',
    reactions: { fire: 178, bulb: 234, laugh: 98, alien: 67 },
    userReacted: {},
    comments: [
      {
        id: 'c5-1',
        authorId: 'user-4',
        authorName: 'git_blame_everyone',
        authorColor: '#f59e0b',
        authorEmoji: '🤠',
        content:
          'You are a braver person than I will ever be. 2000 lines?! I would have rewritten from scratch.',
        createdAt: new Date(Date.now() - 80000000),
      },
      {
        id: 'c5-2',
        authorId: 'user-2',
        authorName: 'stackOverflowSurvivor',
        authorColor: '#22c55e',
        authorEmoji: '🧑‍🔬',
        content:
          'The compiler is not your enemy. It is your overprotective parent.',
        createdAt: new Date(Date.now() - 70000000),
      },
      {
        id: 'c5-3',
        authorId: 'user-8',
        authorName: 'junior_dev_energy',
        authorColor: '#7c5af3',
        authorEmoji: '🐣',
        content: 'Is it weird that I found this story heartwarming? 🥲',
        createdAt: new Date(Date.now() - 60000000),
      },
    ],
    createdAt: new Date(Date.now() - 86400000),
    tags: ['typescript', 'refactoring', 'pain'],
  },
];

@Injectable({ providedIn: 'root' })
export class PostService {
  private _posts = signal<Post[]>(MOCK_POSTS);
  posts = this._posts.asReadonly();

  addPost(
    content: string,
    category: PostCategory,
    tags: string[],
    authorId: string,
    authorName: string,
    authorColor: string,
    authorEmoji: string,
    authorRole: string,
  ): void {
    const newPost: Post = {
      id: `p-${Date.now()}`,
      authorId,
      authorName,
      authorColor,
      authorEmoji,
      authorRole,
      content,
      category,
      reactions: { fire: 0, bulb: 0, laugh: 0, alien: 0 },
      userReacted: {},
      comments: [],
      createdAt: new Date(),
      tags,
    };
    this._posts.update((posts) => [newPost, ...posts]);
  }

  addComment(
    postId: string,
    content: string,
    authorId: string,
    authorName: string,
    authorColor: string,
    authorEmoji: string,
  ): void {
    const comment: PostComment = {
      id: `cmt-${Date.now()}`,
      authorId,
      authorName,
      authorColor,
      authorEmoji,
      content,
      createdAt: new Date(),
    };
    this._posts.update((posts) =>
      posts.map((p) => {
        if (p.id !== postId) return p;
        return { ...p, comments: [...p.comments, comment] };
      }),
    );
  }

  react(postId: string, reaction: keyof PostReactions): void {
    this._posts.update((posts) =>
      posts.map((p) => {
        if (p.id !== postId) return p;
        const already = p.userReacted[reaction];
        return {
          ...p,
          reactions: {
            ...p.reactions,
            [reaction]: already
              ? p.reactions[reaction] - 1
              : p.reactions[reaction] + 1,
          },
          userReacted: { ...p.userReacted, [reaction]: !already },
        };
      }),
    );
  }

  deletePost(postId: string): void {
    this._posts.update((posts) => posts.filter((p) => p.id !== postId));
  }
}
