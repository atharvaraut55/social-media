import { Injectable, signal, computed } from '@angular/core';
import { User } from '../models/user.model';

const CURRENT_USER: User = {
  id: 'user-1',
  username: 'devmode_on',
  displayName: 'You (Yes, You!)',
  bio: 'Turning caffeine into code since 2018. Still debugging. Send help. 🆘',
  role: 'both',
  avatarColor: '#7c5af3',
  avatarEmoji: '🧑‍💻',
  postsCount: 12,
  tasksCompleted: 47,
  issuesSolved: 8,
  streak: 5,
  joinedAt: new Date('2024-01-15'),
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _currentUser = signal<User>(CURRENT_USER);

  currentUser = this._currentUser.asReadonly();

  streakLevel = computed(() => {
    const s = this._currentUser().streak;
    if (s === 0) return { label: '🥔 Couch Potato', color: '#a0a0b8' };
    if (s < 3) return { label: '🌱 Just Woke Up', color: '#22c55e' };
    if (s < 7) return { label: '🔥 Getting Spicy', color: '#f59e0b' };
    if (s < 14) return { label: '⚡ Productivity Beast', color: '#3b82f6' };
    if (s < 30) return { label: '🚀 Rocket Mode', color: '#7c5af3' };
    return { label: '🌌 Galaxy Brain', color: '#06b6d4' };
  });

  updateUser(patch: Partial<User>): void {
    this._currentUser.update((u) => ({ ...u, ...patch }));
  }

  incrementStreak(): void {
    this._currentUser.update((u) => ({ ...u, streak: u.streak + 1 }));
  }

  incrementTasksCompleted(): void {
    this._currentUser.update((u) => ({
      ...u,
      tasksCompleted: u.tasksCompleted + 1,
    }));
  }

  incrementPostsCount(): void {
    this._currentUser.update((u) => ({ ...u, postsCount: u.postsCount + 1 }));
  }

  incrementIssuesSolved(): void {
    this._currentUser.update((u) => ({
      ...u,
      issuesSolved: u.issuesSolved + 1,
    }));
  }
}
