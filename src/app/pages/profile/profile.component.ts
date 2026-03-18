import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { DatePipe } from '@angular/common';

const LEVEL_SYSTEM = [
  {
    min: 0,
    max: 2,
    label: '🥔 Couch Potato',
    desc: "Haven't done much... have you tried turning off Netflix?",
  },
  {
    min: 3,
    max: 6,
    label: '🌱 Just Woke Up',
    desc: 'Signs of life detected! Keep going!',
  },
  {
    min: 7,
    max: 13,
    label: '🔥 Getting Spicy',
    desc: "You're on fire! (The good kind, not the production kind)",
  },
  {
    min: 14,
    max: 29,
    label: '⚡ Productivity Beast',
    desc: 'Absolutely unhinged. We respect it.',
  },
  {
    min: 30,
    max: 59,
    label: '🚀 Rocket Mode',
    desc: "Are you even human? Seriously, we're asking.",
  },
  {
    min: 60,
    max: Infinity,
    label: '🌌 Galaxy Brain',
    desc: 'You have transcended productivity. You ARE productivity.',
  },
];

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="profile-page">
      <!-- Profile Hero -->
      <div class="profile-hero glass-card">
        <div
          class="hero-bg"
          [style.background]="
            'radial-gradient(ellipse at top, ' +
            user().avatarColor +
            '22 0%, transparent 70%)'
          "
        ></div>
        <div class="hero-content">
          <div class="avatar-circle" [style.background]="user().avatarColor">
            {{ user().avatarEmoji }}
            @if (user().streak >= 3) {
              <div class="streak-ring"></div>
            }
          </div>

          <div class="hero-info">
            @if (!editMode()) {
              <h1 class="profile-name">{{ user().displayName }}</h1>
              <div class="profile-handle">&#64;{{ user().username }}</div>
              <div class="profile-bio">{{ user().bio }}</div>
              <div class="profile-meta">
                <span class="role-badge" [class]="'role-' + user().role">
                  @if (user().role === 'developer') {
                    👨‍💻 Developer
                  } @else if (user().role === 'user') {
                    👤 Normal Human
                  } @else {
                    🦄 Developer + Human
                  }
                </span>
                <span class="join-date">
                  <span class="material-icons-round icon-sm"
                    >calendar_today</span
                  >
                  Joined {{ user().joinedAt | date: 'MMMM yyyy' }}
                </span>
              </div>
              <button class="btn btn-ghost btn-sm mt-3" (click)="startEdit()">
                <span class="material-icons-round icon-sm">edit</span>
                Edit Profile
              </button>
            } @else {
              <div class="edit-form animate-fadeIn">
                <div class="form-group">
                  <label class="form-label">Display Name</label>
                  <input
                    class="form-input"
                    [(ngModel)]="editName"
                    placeholder="Your display name"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">Username</label>
                  <input
                    class="form-input"
                    [(ngModel)]="editUsername"
                    placeholder="@username"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label"
                    >Bio — introduce yourself (funny is encouraged)</label
                  >
                  <textarea
                    class="form-textarea"
                    [(ngModel)]="editBio"
                    rows="2"
                    placeholder="Tell us who you are. Or lie. We'll never know."
                  ></textarea>
                </div>
                <div class="form-group">
                  <label class="form-label">Role</label>
                  <select class="form-select" [(ngModel)]="editRole">
                    <option value="user">👤 Normal Human</option>
                    <option value="developer">👨‍💻 Developer</option>
                    <option value="both">🦄 Developer + Human</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Avatar Emoji</label>
                  <div class="emoji-picker">
                    @for (emoji of avatarEmojis; track emoji) {
                      <button
                        class="emoji-btn"
                        [class.selected]="editEmoji === emoji"
                        (click)="editEmoji = emoji"
                      >
                        {{ emoji }}
                      </button>
                    }
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Avatar Color</label>
                  <div class="color-picker">
                    @for (color of avatarColors; track color) {
                      <button
                        class="color-btn"
                        [style.background]="color"
                        [class.selected]="editColor === color"
                        (click)="editColor = color"
                      ></button>
                    }
                  </div>
                </div>
                <div class="flex gap-2">
                  <button class="btn btn-primary" (click)="saveEdit()">
                    Save Changes 💾
                  </button>
                  <button class="btn btn-ghost" (click)="editMode.set(false)">
                    Cancel
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-row">
        <div class="stat-card glass-card">
          <div class="stat-icon">📝</div>
          <div class="stat-number">{{ user().postsCount }}</div>
          <div class="stat-label">Posts Shared</div>
          <div class="stat-sub">
            {{
              user().postsCount >= 10
                ? 'Certified yapper 🗣️'
                : 'Just getting started!'
            }}
          </div>
        </div>
        <div class="stat-card glass-card">
          <div class="stat-icon">✅</div>
          <div class="stat-number">{{ user().tasksCompleted }}</div>
          <div class="stat-label">Tasks Crushed</div>
          <div class="stat-sub">
            {{
              user().tasksCompleted >= 50 ? 'Task destroyer 💀' : 'Keep at it!'
            }}
          </div>
        </div>
        <div class="stat-card glass-card">
          <div class="stat-icon">🛟</div>
          <div class="stat-number">{{ user().issuesSolved }}</div>
          <div class="stat-label">Devs Saved</div>
          <div class="stat-sub">
            {{
              user().issuesSolved >= 5 ? 'Local hero 🦸' : 'Go help someone!'
            }}
          </div>
        </div>
        <div class="stat-card glass-card">
          <div class="stat-icon">🔥</div>
          <div class="stat-number">{{ user().streak }}</div>
          <div class="stat-label">Day Streak</div>
          <div class="stat-sub">{{ streakLevel().label }}</div>
        </div>
      </div>

      <!-- Streak/Level Card -->
      <div class="level-card glass-card">
        <div class="level-header">
          <div>
            <h2 class="level-title">{{ currentLevel().label }}</h2>
            <p class="level-desc">{{ currentLevel().desc }}</p>
          </div>
          <div class="streak-display">
            <span class="streak-flames">🔥</span>
            <span class="streak-number">{{ user().streak }}</span>
            <span class="streak-unit">day streak</span>
          </div>
        </div>

        <div class="level-progress">
          <div class="level-labels">
            <span class="text-sm text-muted">Current level</span>
            <span class="text-sm text-muted">{{ nextLevelInfo() }}</span>
          </div>
          <div class="progress-bar mt-1">
            <div
              class="progress-bar-fill"
              [style.width]="levelProgress() + '%'"
            ></div>
          </div>
        </div>

        <div class="level-grid">
          @for (level of levels; track level.label) {
            <div
              class="level-item"
              [class.unlocked]="user().streak >= level.min"
              [class.current]="isCurrentLevel(level)"
            >
              <span class="level-emoji">{{ level.label.split(' ')[0] }}</span>
              <span class="level-name">{{
                level.label.slice(level.label.indexOf(' ') + 1)
              }}</span>
              <span class="level-req text-xs text-muted"
                >{{ level.min }}+ days</span
              >
            </div>
          }
        </div>

        <div class="streak-actions">
          <button class="btn btn-primary" (click)="claimStreak()">
            🔥 Claim Today's Streak!
          </button>
          <span class="text-sm text-muted"
            >(totally not just a button for demo purposes)</span
          >
        </div>
      </div>

      @if (toast()) {
        <div class="toast-container">
          <div class="toast success animate-bounceIn">{{ toast() }}</div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .profile-page {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .profile-hero {
        padding: 32px;
        position: relative;
        overflow: hidden;
      }

      .hero-bg {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        pointer-events: none;
      }

      .hero-content {
        display: flex;
        gap: 24px;
        align-items: flex-start;
        position: relative;
        z-index: 1;
      }

      .avatar-circle {
        width: 90px;
        height: 90px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 44px;
        flex-shrink: 0;
        position: relative;
      }

      .streak-ring {
        position: absolute;
        inset: -4px;
        border-radius: 50%;
        border: 3px solid var(--yellow);
        animation: glow 2s ease infinite;
      }

      .hero-info {
        flex: 1;
      }

      .profile-name {
        font-size: 26px;
        font-weight: 900;
      }
      .profile-handle {
        font-size: 14px;
        color: var(--text-muted);
        margin-top: 2px;
      }
      .profile-bio {
        font-size: 14px;
        color: var(--text-secondary);
        margin-top: 8px;
        line-height: 1.6;
        max-width: 480px;
      }

      .profile-meta {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-top: 12px;
        flex-wrap: wrap;
      }

      .role-badge {
        padding: 4px 12px;
        border-radius: var(--radius-full);
        font-size: 12px;
        font-weight: 600;
      }
      .role-badge.role-developer {
        background: var(--accent-dim);
        color: var(--accent);
      }
      .role-badge.role-user {
        background: var(--green-dim);
        color: var(--green);
      }
      .role-badge.role-both {
        background: var(--cyan-dim);
        color: var(--cyan);
      }

      .join-date {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: var(--text-muted);
      }

      .edit-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-width: 480px;
      }

      .emoji-picker {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .emoji-btn {
        width: 36px;
        height: 36px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border);
        background: var(--bg-input);
        font-size: 18px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all var(--transition);
      }
      .emoji-btn.selected {
        border-color: var(--accent);
        background: var(--accent-dim);
      }
      .emoji-btn:hover {
        border-color: var(--border-hover);
      }

      .color-picker {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .color-btn {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        transition: all var(--transition);
      }
      .color-btn.selected {
        border-color: white;
        transform: scale(1.2);
      }
      .color-btn:hover {
        transform: scale(1.15);
      }

      /* Stats */
      .stats-row {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 12px;
      }

      @media (max-width: 900px) {
        .stats-row {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      .stat-card {
        padding: 20px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }

      .stat-icon {
        font-size: 32px;
      }
      .stat-number {
        font-size: 32px;
        font-weight: 900;
        color: var(--accent);
      }
      .stat-label {
        font-size: 12px;
        font-weight: 600;
        color: var(--text-secondary);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .stat-sub {
        font-size: 11px;
        color: var(--text-muted);
        font-style: italic;
      }

      /* Level Card */
      .level-card {
        padding: 24px;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .level-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: 16px;
      }

      .level-title {
        font-size: 24px;
        font-weight: 800;
      }
      .level-desc {
        font-size: 13px;
        color: var(--text-secondary);
        margin-top: 4px;
        font-style: italic;
      }

      .streak-display {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }
      .streak-flames {
        font-size: 36px;
      }
      .streak-number {
        font-size: 40px;
        font-weight: 900;
        color: var(--yellow);
        line-height: 1;
      }
      .streak-unit {
        font-size: 11px;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.1em;
      }

      .level-labels {
        display: flex;
        justify-content: space-between;
      }

      .level-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }

      @media (max-width: 768px) {
        .level-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      .level-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        padding: 10px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border);
        background: var(--bg-elevated);
        opacity: 0.4;
        transition: all var(--transition);
      }
      .level-item.unlocked {
        opacity: 1;
      }
      .level-item.current {
        border-color: var(--accent);
        background: var(--accent-dim);
        animation: glow 2s ease infinite;
      }

      .level-emoji {
        font-size: 24px;
      }
      .level-name {
        font-size: 11px;
        font-weight: 600;
        text-align: center;
      }
      .level-req {
        margin-top: 2px;
      }

      .streak-actions {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
    `,
  ],
})
export class ProfileComponent {
  private authService = inject(AuthService);

  user = this.authService.currentUser;
  streakLevel = this.authService.streakLevel;

  editMode = signal(false);
  toast = signal('');

  editName = '';
  editUsername = '';
  editBio = '';
  editRole: 'user' | 'developer' | 'both' = 'both';
  editEmoji = '';
  editColor = '';

  levels = LEVEL_SYSTEM;

  avatarEmojis = [
    '🧑‍💻',
    '👸',
    '🤠',
    '🧑‍🔬',
    '🧙',
    '🐣',
    '🤖',
    '🦊',
    '🐙',
    '🧑‍🚀',
    '🦸',
    '🧌',
  ];
  avatarColors = [
    '#7c5af3',
    '#22c55e',
    '#ef4444',
    '#f59e0b',
    '#3b82f6',
    '#ec4899',
    '#06b6d4',
    '#8b5cf6',
    '#f97316',
    '#14b8a6',
  ];

  currentLevel() {
    const streak = this.user().streak;
    return (
      LEVEL_SYSTEM.find((l) => streak >= l.min && streak <= l.max) ||
      LEVEL_SYSTEM[LEVEL_SYSTEM.length - 1]
    );
  }

  isCurrentLevel(level: (typeof LEVEL_SYSTEM)[0]): boolean {
    const streak = this.user().streak;
    return streak >= level.min && streak <= level.max;
  }

  nextLevelInfo(): string {
    const streak = this.user().streak;
    const currentIdx = LEVEL_SYSTEM.findIndex(
      (l) => streak >= l.min && streak <= l.max,
    );
    if (currentIdx === LEVEL_SYSTEM.length - 1)
      return "Max level! You're a god.";
    const next = LEVEL_SYSTEM[currentIdx + 1];
    return `${next.min - streak} days to ${next.label.split(' ').slice(1).join(' ')}`;
  }

  levelProgress(): number {
    const streak = this.user().streak;
    const current = this.currentLevel();
    if (current.max === Infinity) return 100;
    const range = current.max - current.min + 1;
    return Math.min(((streak - current.min) / range) * 100, 100);
  }

  startEdit(): void {
    const u = this.user();
    this.editName = u.displayName;
    this.editUsername = u.username;
    this.editBio = u.bio;
    this.editRole = u.role;
    this.editEmoji = u.avatarEmoji;
    this.editColor = u.avatarColor;
    this.editMode.set(true);
  }

  saveEdit(): void {
    this.authService.updateUser({
      displayName: this.editName,
      username: this.editUsername,
      bio: this.editBio,
      role: this.editRole,
      avatarEmoji: this.editEmoji,
      avatarColor: this.editColor,
    });
    this.editMode.set(false);
    this.showToast('Profile updated! Looking fresh. 💅');
  }

  claimStreak(): void {
    this.authService.incrementStreak();
    this.showToast(
      `🔥 Streak is now ${this.user().streak} days! ${this.streakLevel().label}`,
    );
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 3500);
  }
}
