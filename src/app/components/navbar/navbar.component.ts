import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar-left">
        <a routerLink="/" class="navbar-brand">
          <span class="brand-icon">⚡</span>
          <span class="brand-name">ProductivityHub</span>
        </a>
        <span class="brand-tagline hide-mobile"
          >— where procrastination goes to die</span
        >
      </div>
      <div class="navbar-center hide-mobile">
        <div class="nav-search">
          <span class="material-icons-round icon-sm text-muted">search</span>
          <input
            class="nav-search-input"
            placeholder="Search posts, issues, tasks..."
            readonly
          />
          <kbd>⌘ K</kbd>
        </div>
      </div>
      <div class="navbar-right">
        <div class="streak-badge" title="Your productivity streak!">
          🔥 {{ user().streak }} day streak
        </div>
        <div class="nav-avatar" [style.background]="user().avatarColor">
          {{ user().avatarEmoji }}
        </div>
      </div>
    </nav>
  `,
  styles: [
    `
      .navbar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 60px;
        background: rgba(10, 10, 15, 0.92);
        backdrop-filter: blur(20px);
        border-bottom: 1px solid var(--border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20px;
        z-index: 1000;
        gap: 16px;
      }

      .navbar-left {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;
      }
      .navbar-right {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;
      }
      .navbar-center {
        flex: 1;
        max-width: 480px;
        margin: 0 auto;
      }

      .navbar-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        text-decoration: none;
        color: var(--text-primary);
      }
      .navbar-brand:hover {
        color: var(--accent);
      }

      .brand-icon {
        font-size: 22px;
        filter: drop-shadow(0 0 8px var(--accent));
        animation: streakPulse 2s ease infinite;
      }

      .brand-name {
        font-size: 18px;
        font-weight: 800;
        background: linear-gradient(135deg, #7c5af3, #06b6d4);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .brand-tagline {
        font-size: 12px;
        color: var(--text-muted);
        font-style: italic;
      }

      .nav-search {
        display: flex;
        align-items: center;
        gap: 8px;
        background: var(--bg-input);
        border: 1px solid var(--border);
        border-radius: var(--radius-full);
        padding: 6px 14px;
        cursor: pointer;
        transition: border-color var(--transition);
      }
      .nav-search:hover {
        border-color: var(--border-hover);
      }
      .nav-search-input {
        background: transparent;
        border: none;
        outline: none;
        color: var(--text-muted);
        font-family: var(--font-sans);
        font-size: 13px;
        width: 100%;
        cursor: pointer;
      }

      kbd {
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: 4px;
        padding: 1px 6px;
        font-size: 11px;
        color: var(--text-muted);
        font-family: var(--font-mono);
        white-space: nowrap;
      }

      .streak-badge {
        padding: 5px 12px;
        background: rgba(245, 158, 11, 0.1);
        border: 1px solid rgba(245, 158, 11, 0.3);
        border-radius: var(--radius-full);
        font-size: 12px;
        font-weight: 600;
        color: var(--yellow);
        cursor: default;
        animation: streakPulse 3s ease infinite;
      }

      .nav-avatar {
        width: 36px;
        height: 36px;
        border-radius: var(--radius-full);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        cursor: pointer;
        border: 2px solid var(--border);
        transition:
          border-color var(--transition),
          transform var(--transition);
      }
      .nav-avatar:hover {
        border-color: var(--accent);
        transform: scale(1.08);
      }
    `,
  ],
})
export class NavbarComponent {
  private authService = inject(AuthService);
  user = this.authService.currentUser;
}
