import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TaskService } from '../../services/task.service';

const DEV_TIPS = [
  '"Any fool can write code that a computer can understand. Good programmers write code that humans can understand." — Martin Fowler',
  '"It works on my machine" is not a deployment strategy. Maybe.',
  '"99 little bugs in the code, 99 little bugs... take one down, patch it around... 127 little bugs in the code."',
  '"The best code is no code at all." — But then what would we complain about?',
  '"I\'m not lazy, I\'m just on energy-saving mode." — Every dev on Friday afternoon',
  '"There are 10 types of people: those who understand binary, and those who don\'t."',
  '"Real programmers count from 0."',
];

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="sidebar-user" [routerLink]="['/profile']">
        <div class="user-avatar" [style.background]="user().avatarColor">
          {{ user().avatarEmoji }}
        </div>
        <div class="user-info">
          <div class="user-name">{{ user().displayName }}</div>
          <div class="user-handle">&#64;{{ user().username }}</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <a
          class="nav-item"
          routerLink="/"
          routerLinkActive="active"
          [routerLinkActiveOptions]="{ exact: true }"
        >
          <span class="material-icons-round">dynamic_feed</span>
          <span>Feed</span>
        </a>
        <a class="nav-item" routerLink="/tasks" routerLinkActive="active">
          <span class="material-icons-round">task_alt</span>
          <span>My Tasks</span>
          <span class="nav-badge">{{ totalTasks() }}</span>
        </a>
        <a class="nav-item" routerLink="/dev-issues" routerLinkActive="active">
          <span class="material-icons-round">bug_report</span>
          <span>Dev Board</span>
          <span class="nav-badge dev">!</span>
        </a>
        <a class="nav-item" routerLink="/profile" routerLinkActive="active">
          <span class="material-icons-round">person</span>
          <span>Profile</span>
        </a>
      </nav>

      <div class="sidebar-streak">
        <div class="streak-header">
          <span>🔥 Streak</span>
          <span class="streak-count">{{ user().streak }} days</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill" [style.width]="streakWidth()"></div>
        </div>
        <div class="streak-level" [style.color]="streakLevel().color">
          {{ streakLevel().label }}
        </div>
      </div>

      <div class="sidebar-stats">
        <div class="stat-item">
          <span class="stat-value">{{ user().tasksCompleted }}</span>
          <span class="stat-label">Tasks Done</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ user().postsCount }}</span>
          <span class="stat-label">Posts</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ user().issuesSolved }}</span>
          <span class="stat-label">Helped</span>
        </div>
      </div>

      <div class="sidebar-tip">
        <div class="tip-label">💡 Tip of the Day</div>
        <div class="tip-text">{{ currentTip() }}</div>
        <button class="btn-ghost btn btn-sm mt-2" (click)="nextTip()">
          Next tip →
        </button>
      </div>
    </aside>
  `,
  styles: [
    `
      .sidebar {
        width: 260px;
        height: calc(100vh - 60px);
        position: fixed;
        top: 60px;
        left: 0;
        background: var(--bg-secondary);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 16px 12px;
        overflow-y: auto;
      }

      .sidebar-user {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border-radius: var(--radius-md);
        cursor: pointer;
        transition: background var(--transition);
        margin-bottom: 4px;
      }
      .sidebar-user:hover {
        background: var(--bg-elevated);
      }

      .user-avatar {
        width: 40px;
        height: 40px;
        border-radius: var(--radius-full);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        flex-shrink: 0;
      }

      .user-name {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .user-handle {
        font-size: 12px;
        color: var(--text-muted);
      }

      .sidebar-nav {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .nav-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: var(--radius-md);
        text-decoration: none;
        color: var(--text-secondary);
        font-size: 14px;
        font-weight: 500;
        transition: all var(--transition);
        position: relative;
      }
      .nav-item:hover {
        background: var(--bg-elevated);
        color: var(--text-primary);
      }
      .nav-item.active {
        background: var(--accent-dim);
        color: var(--accent);
      }
      .nav-item .material-icons-round {
        font-size: 20px;
      }

      .nav-badge {
        margin-left: auto;
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: var(--radius-full);
        padding: 1px 7px;
        font-size: 11px;
        color: var(--text-muted);
      }
      .nav-badge.dev {
        background: var(--red-dim);
        border-color: rgba(239, 68, 68, 0.3);
        color: var(--red);
        font-weight: 700;
      }

      .sidebar-streak {
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 12px;
        margin-top: 4px;
      }

      .streak-header {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        font-weight: 600;
        margin-bottom: 8px;
      }
      .streak-count {
        color: var(--yellow);
      }

      .streak-level {
        font-size: 12px;
        font-weight: 600;
        margin-top: 6px;
        text-align: center;
      }

      .sidebar-stats {
        display: flex;
        justify-content: space-around;
        padding: 12px;
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
      }

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }
      .stat-value {
        font-size: 18px;
        font-weight: 800;
        color: var(--accent);
      }
      .stat-label {
        font-size: 10px;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .sidebar-tip {
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 12px;
        margin-top: auto;
      }
      .tip-label {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--yellow);
        margin-bottom: 6px;
      }
      .tip-text {
        font-size: 12px;
        color: var(--text-secondary);
        line-height: 1.5;
        font-style: italic;
      }

      @media (max-width: 900px) {
        .sidebar {
          display: none;
        }
      }
    `,
  ],
})
export class SidebarComponent {
  private authService = inject(AuthService);
  private taskService = inject(TaskService);

  user = this.authService.currentUser;
  streakLevel = this.authService.streakLevel;
  totalTasks = this.taskService.totalCount;

  private tipIndex = signal(0);
  currentTip = signal(DEV_TIPS[0]);

  nextTip(): void {
    const next = (this.tipIndex() + 1) % DEV_TIPS.length;
    this.tipIndex.set(next);
    this.currentTip.set(DEV_TIPS[next]);
  }

  streakWidth(): string {
    const s = this.user().streak;
    const pct = Math.min((s / 30) * 100, 100);
    return `${pct}%`;
  }
}
