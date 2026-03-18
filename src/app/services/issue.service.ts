import { Injectable, signal } from '@angular/core';
import {
  Issue,
  IssueComment,
  IssueStatus,
  IssueTag,
} from '../models/issue.model';

const MOCK_ISSUES: Issue[] = [
  {
    id: 'i1',
    authorId: 'user-4',
    authorName: 'git_blame_everyone',
    authorColor: '#f59e0b',
    authorEmoji: '🤠',
    title:
      'Why does my async function return Promise<undefined> even though I async/awaited everything?',
    description:
      "I've been staring at this for 4 hours. My rubber duck quit. My dog is judging me. Please help. The function is supposed to fetch user data but keeps returning undefined no matter what I do. I've tried everything google has to offer.",
    codeSnippet: `async function fetchUser(id) {\n  const response = await fetch(\`/api/users/\${id}\`);\n  const data = response.json(); // forgot await lol\n  return data;\n}`,
    language: 'javascript',
    tags: ['bug', 'help'],
    status: 'open',
    comments: [
      {
        id: 'c1',
        authorId: 'user-2',
        authorName: 'stackOverflowSurvivor',
        authorColor: '#22c55e',
        authorEmoji: '🧑‍🔬',
        content:
          "You're missing an await on line 3 — `response.json()` is also a Promise! Classic. We've all been there. Twice. This week.",
        codeSnippet: `const data = await response.json(); // HERE`,
        isAnswer: true,
        createdAt: new Date(Date.now() - 1800000),
        upvotes: 23,
        userUpvoted: false,
      },
    ],
    upvotes: 45,
    userUpvoted: false,
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: 'i2',
    authorId: 'user-6',
    authorName: 'typescript_evangelist',
    authorColor: '#06b6d4',
    authorEmoji: '🤓',
    title:
      'CSS animation works in Chrome but dies in Firefox. Is Firefox even a browser anymore?',
    description:
      "Built this beautiful glass morphism animation. Works perfectly in Chrome. In Firefox it looks like it was designed by a caffeinated raccoon with a fetish for glitching. vendor prefixes aren't helping.",
    codeSnippet: `.card {\n  backdrop-filter: blur(10px);\n  -webkit-backdrop-filter: blur(10px);\n  /* works in chrome, firefox just says "nah" */\n}`,
    language: 'css',
    tags: ['bug', 'help', 'discussion'],
    status: 'inprogress',
    comments: [
      {
        id: 'c2',
        authorId: 'user-7',
        authorName: 'css_wizard_99',
        authorColor: '#ec4899',
        authorEmoji: '🧙',
        content:
          'Firefox only added backdrop-filter support in v103 (2022). Make sure you enable `layout.css.backdrop-filter.enabled` in about:config for older versions. Also, wrap the element in `overflow: hidden` parent — Firefox needs that hint.',
        isAnswer: false,
        createdAt: new Date(Date.now() - 1200000),
        upvotes: 11,
        userUpvoted: false,
      },
    ],
    upvotes: 34,
    userUpvoted: false,
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: 'i3',
    authorId: 'user-8',
    authorName: 'junior_dev_energy',
    authorColor: '#7c5af3',
    authorEmoji: '🐣',
    title:
      '[URGENT] Production is down. Boss is calling. I am living in fear. Please help.',
    description:
      "Pushed a hotfix at 5pm on a Friday. I know, I know. Now the entire auth system is returning 500 errors. Users can't log in. I have 3 minutes before my boss finds me. PLEASE.",
    codeSnippet: `// I changed this\nconst secret = process.env.JWT_SECRET;\n// to this (deployed to prod)\nconst secret = 'my_super_secret_key_haha';`,
    language: 'javascript',
    tags: ['urgent', 'bug', 'help'],
    status: 'open',
    comments: [],
    upvotes: 89,
    userUpvoted: false,
    createdAt: new Date(Date.now() - 900000),
  },
  {
    id: 'i4',
    authorId: 'user-3',
    authorName: 'morningRoutineQueen',
    authorColor: '#ec4899',
    authorEmoji: '👸',
    title:
      'Feature Request: How to build a "focus mode" that actually blocks social media?',
    description:
      "I want to build a browser extension that blocks distracting sites during focus sessions. I keep ending up on Reddit when I'm supposed to be working. Yes, I'm on a productivity app while procrastinating. The irony is not lost on me.",
    tags: ['feature', 'question'],
    status: 'open',
    comments: [],
    upvotes: 56,
    userUpvoted: false,
    createdAt: new Date(Date.now() - 21600000),
  },
];

@Injectable({ providedIn: 'root' })
export class IssueService {
  private _issues = signal<Issue[]>(MOCK_ISSUES);
  issues = this._issues.asReadonly();

  addIssue(
    title: string,
    description: string,
    codeSnippet: string,
    language: string,
    tags: IssueTag[],
    authorId: string,
    authorName: string,
    authorColor: string,
    authorEmoji: string,
  ): void {
    const issue: Issue = {
      id: `i-${Date.now()}`,
      authorId,
      authorName,
      authorColor,
      authorEmoji,
      title,
      description,
      codeSnippet: codeSnippet || undefined,
      language: language || undefined,
      tags,
      status: 'open',
      comments: [],
      upvotes: 0,
      userUpvoted: false,
      createdAt: new Date(),
    };
    this._issues.update((issues) => [issue, ...issues]);
  }

  addComment(
    issueId: string,
    content: string,
    codeSnippet: string,
    authorId: string,
    authorName: string,
    authorColor: string,
    authorEmoji: string,
  ): void {
    const comment: IssueComment = {
      id: `c-${Date.now()}`,
      authorId,
      authorName,
      authorColor,
      authorEmoji,
      content,
      codeSnippet: codeSnippet || undefined,
      isAnswer: false,
      createdAt: new Date(),
      upvotes: 0,
      userUpvoted: false,
    };
    this._issues.update((issues) =>
      issues.map((i) => {
        if (i.id !== issueId) return i;
        return { ...i, comments: [...i.comments, comment] };
      }),
    );
  }

  markSolved(issueId: string): void {
    this._issues.update((issues) =>
      issues.map((i) => {
        if (i.id !== issueId) return i;
        return { ...i, status: 'solved' as IssueStatus, solvedAt: new Date() };
      }),
    );
  }

  upvoteIssue(issueId: string): void {
    this._issues.update((issues) =>
      issues.map((i) => {
        if (i.id !== issueId) return i;
        return {
          ...i,
          upvotes: i.userUpvoted ? i.upvotes - 1 : i.upvotes + 1,
          userUpvoted: !i.userUpvoted,
        };
      }),
    );
  }

  upvoteComment(issueId: string, commentId: string): void {
    this._issues.update((issues) =>
      issues.map((i) => {
        if (i.id !== issueId) return i;
        return {
          ...i,
          comments: i.comments.map((c) => {
            if (c.id !== commentId) return c;
            return {
              ...c,
              upvotes: c.userUpvoted ? c.upvotes - 1 : c.upvotes + 1,
              userUpvoted: !c.userUpvoted,
            };
          }),
        };
      }),
    );
  }

  markCommentAsAnswer(issueId: string, commentId: string): void {
    this._issues.update((issues) =>
      issues.map((i) => {
        if (i.id !== issueId) return i;
        return {
          ...i,
          status: 'solved' as IssueStatus,
          solvedAt: new Date(),
          comments: i.comments.map((c) => ({
            ...c,
            isAnswer: c.id === commentId,
          })),
        };
      }),
    );
  }

  updateStatus(issueId: string, status: IssueStatus): void {
    this._issues.update((issues) =>
      issues.map((i) => (i.id === issueId ? { ...i, status } : i)),
    );
  }
}
