import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IssueService } from '../../services/issue.service';
import { AuthService } from '../../services/auth.service';
import { Issue, IssueTag, IssueStatus } from '../../models/issue.model';
import { DatePipe } from '@angular/common';

const TAG_COLORS: Record<IssueTag, string> = {
  bug: 'red',
  feature: 'cyan',
  help: 'yellow',
  question: 'blue',
  discussion: 'muted',
  urgent: 'pink',
};

const STATUS_META: Record<
  IssueStatus,
  { emoji: string; label: string; color: string }
> = {
  open: { emoji: '🔴', label: 'Open', color: '#ef4444' },
  inprogress: { emoji: '⚡', label: 'In Progress', color: '#3b82f6' },
  solved: { emoji: '✅', label: 'Solved', color: '#22c55e' },
};

@Component({
  selector: 'app-dev-issues',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="dev-issues-page">
      <!-- Header -->
      <div class="dev-header glass-card">
        <div>
          <h1 class="page-title">🐛 Dev Issues Board</h1>
          <p class="page-subtitle">
            Stack Overflow wishes it was this cool. Post bugs, get help, feel
            validated.
          </p>
        </div>
        <button class="btn btn-primary" (click)="showNewIssueForm.set(true)">
          <span class="material-icons-round icon-sm">add</span>
          Post Issue
        </button>
      </div>

      <!-- Filters & Sort -->
      <div class="issue-controls glass-card">
        <div class="filter-group">
          <span class="text-muted text-sm">Status:</span>
          <button
            class="filter-btn"
            [class.active]="statusFilter() === 'all'"
            (click)="statusFilter.set('all')"
          >
            All
          </button>
          @for (s of statuses; track s.value) {
            <button
              class="filter-btn"
              [class.active]="statusFilter() === s.value"
              (click)="statusFilter.set(s.value)"
            >
              {{ s.emoji }} {{ s.label }}
            </button>
          }
        </div>
        <div class="filter-group">
          <span class="text-muted text-sm">Sort:</span>
          <button
            class="filter-btn"
            [class.active]="sort() === 'newest'"
            (click)="sort.set('newest')"
          >
            🕐 Newest
          </button>
          <button
            class="filter-btn"
            [class.active]="sort() === 'upvotes'"
            (click)="sort.set('upvotes')"
          >
            ⬆️ Top
          </button>
          <button
            class="filter-btn"
            [class.active]="sort() === 'comments'"
            (click)="sort.set('comments')"
          >
            💬 Active
          </button>
        </div>
      </div>

      <!-- New Issue Form -->
      @if (showNewIssueForm()) {
        <div class="new-issue-form glass-card animate-slideIn">
          <div class="form-header">
            <h3>🚨 New Issue</h3>
            <button class="btn-icon" (click)="showNewIssueForm.set(false)">
              <span class="material-icons-round">close</span>
            </button>
          </div>

          <div class="form-group">
            <label class="form-label"
              >Title — what is dying? (be specific, we're judging)</label
            >
            <input
              class="form-input"
              [(ngModel)]="newTitle"
              placeholder="e.g. CSS works in Chrome but not Firefox and I've lost the will to live"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Description — tell us your tragedy</label>
            <textarea
              class="form-textarea"
              [(ngModel)]="newDesc"
              rows="4"
              placeholder="Describe what you tried, what happened, what you EXPECTED to happen, and how many rubber ducks you've consulted..."
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label"
              >Code Snippet (optional — show us the crimes)</label
            >
            <textarea
              class="form-textarea font-mono"
              [(ngModel)]="newCode"
              rows="5"
              placeholder="// Paste the cursed code here
// We won't judge. We definitely will."
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group" style="flex:1">
              <label class="form-label">Language</label>
              <input
                class="form-input"
                [(ngModel)]="newLang"
                placeholder="javascript, python, css..."
              />
            </div>
            <div class="form-group" style="flex:1">
              <label class="form-label">Tags (pick all that apply)</label>
              <div class="tag-picker">
                @for (tag of availableTags; track tag) {
                  <button
                    class="tag-chip clickable"
                    [class.selected-tag]="selectedTags().includes(tag)"
                    (click)="toggleTag(tag)"
                  >
                    #{{ tag }}
                  </button>
                }
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn btn-ghost" (click)="showNewIssueForm.set(false)">
              Cancel
            </button>
            <button
              class="btn btn-primary"
              (click)="submitIssue()"
              [disabled]="!newTitle.trim()"
            >
              🚀 Post Issue (and pray for help)
            </button>
          </div>
        </div>
      }

      <!-- Toast -->
      @if (toast()) {
        <div class="toast-container">
          <div class="toast info animate-slideIn">{{ toast() }}</div>
        </div>
      }

      <!-- Issues List -->
      <div class="issues-list">
        @for (issue of filteredIssues(); track issue.id) {
          <div
            class="issue-card glass-card animate-fadeIn"
            [class.solved]="issue.status === 'solved'"
          >
            <div class="issue-header">
              <div class="issue-author">
                <div
                  class="avatar-placeholder avatar-sm"
                  [style.background]="issue.authorColor"
                >
                  {{ issue.authorEmoji }}
                </div>
                <div>
                  <span class="author-name">{{ issue.authorName }}</span>
                  <span class="issue-time">{{
                    issue.createdAt | date: 'medium'
                  }}</span>
                </div>
              </div>
              <div
                class="issue-status"
                [style.color]="getStatusMeta(issue.status).color"
              >
                {{ getStatusMeta(issue.status).emoji }}
                {{ getStatusMeta(issue.status).label }}
              </div>
            </div>

            <h3 class="issue-title" (click)="toggleExpanded(issue.id)">
              {{ issue.title }}
            </h3>

            <div class="issue-tags flex gap-1 wrap mt-2">
              @for (tag of issue.tags; track tag) {
                <span class="tag-chip" [class]="'tag-' + tag">#{{ tag }}</span>
              }
            </div>

            <div class="issue-actions">
              <div class="issue-left-actions">
                <button
                  class="reaction-btn"
                  [class.reacted]="issue.userUpvoted"
                  (click)="upvote(issue.id)"
                >
                  ⬆️ {{ issue.upvotes }} votes
                </button>
                <button class="reaction-btn" (click)="toggleExpanded(issue.id)">
                  💬 {{ issue.comments.length }} comments
                </button>
              </div>
              <div class="issue-right-actions">
                @if (
                  issue.authorId === user().id && issue.status !== 'solved'
                ) {
                  <button
                    class="btn btn-success btn-sm"
                    (click)="markSolved(issue.id)"
                  >
                    ✅ Mark Solved
                  </button>
                }
              </div>
            </div>

            <!-- Expanded: description + code + comments -->
            @if (expandedIssue() === issue.id) {
              <div class="issue-expanded animate-fadeIn">
                <div class="issue-description">{{ issue.description }}</div>

                @if (issue.codeSnippet) {
                  <div class="code-block-wrap">
                    <div class="code-lang">{{ issue.language || 'code' }}</div>
                    <div class="code-block">{{ issue.codeSnippet }}</div>
                  </div>
                }

                <!-- Comments -->
                <div class="comments-section">
                  <h4 class="comments-title">
                    💬 {{ issue.comments.length }}
                    {{ issue.comments.length === 1 ? 'Answer' : 'Answers' }}
                  </h4>

                  @for (comment of issue.comments; track comment.id) {
                    <div
                      class="comment-card"
                      [class.is-answer]="comment.isAnswer"
                    >
                      @if (comment.isAnswer) {
                        <div class="answer-mark">✅ Marked as Answer</div>
                      }
                      <div class="comment-header">
                        <div
                          class="avatar-placeholder avatar-sm"
                          [style.background]="comment.authorColor"
                        >
                          {{ comment.authorEmoji }}
                        </div>
                        <span class="author-name">{{
                          comment.authorName
                        }}</span>
                        <span class="issue-time">{{
                          comment.createdAt | date: 'short'
                        }}</span>
                      </div>
                      <div class="comment-content">{{ comment.content }}</div>
                      @if (comment.codeSnippet) {
                        <div class="code-block mt-2">
                          {{ comment.codeSnippet }}
                        </div>
                      }
                      <div class="comment-actions">
                        <button
                          class="reaction-btn"
                          [class.reacted]="comment.userUpvoted"
                          (click)="upvoteComment(issue.id, comment.id)"
                        >
                          ⬆️ {{ comment.upvotes }}
                        </button>
                        @if (
                          issue.authorId === user().id &&
                          issue.status !== 'solved'
                        ) {
                          <button
                            class="btn btn-success btn-sm"
                            (click)="markAsAnswer(issue.id, comment.id)"
                          >
                            ✅ This solved it!
                          </button>
                        }
                      </div>
                    </div>
                  }

                  <!-- Add Comment -->
                  <div class="add-comment">
                    <div
                      class="avatar-placeholder avatar-sm"
                      [style.background]="user().avatarColor"
                    >
                      {{ user().avatarEmoji }}
                    </div>
                    <div class="add-comment-form">
                      <textarea
                        class="form-textarea"
                        [(ngModel)]="commentContent[issue.id]"
                        rows="3"
                        placeholder="Got a solution? Share it! (or just say 'try turning it off and on again')"
                      ></textarea>
                      <textarea
                        class="form-textarea font-mono mt-2"
                        [(ngModel)]="commentCode[issue.id]"
                        rows="3"
                        placeholder="// Optional: paste your fix here"
                      ></textarea>
                      <button
                        class="btn btn-primary btn-sm mt-2"
                        (click)="addComment(issue.id)"
                        [disabled]="!commentContent[issue.id]?.trim()"
                      >
                        💬 Post Reply
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        } @empty {
          <div class="empty-state">
            <div class="empty-icon">🎊</div>
            <h3>No Issues! (How?!)</h3>
            <p>
              Either everyone's perfect or nobody's sharing. Post an issue and
              break the silence.
            </p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .dev-issues-page {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .dev-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 24px;
        gap: 12px;
        flex-wrap: wrap;
      }
      .page-title {
        font-size: 22px;
        font-weight: 800;
      }
      .page-subtitle {
        font-size: 13px;
        color: var(--text-muted);
        margin-top: 2px;
      }

      .issue-controls {
        display: flex;
        gap: 16px;
        padding: 12px 16px;
        flex-wrap: wrap;
      }

      .filter-group {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }

      .filter-btn {
        padding: 5px 12px;
        border-radius: var(--radius-full);
        border: 1px solid var(--border);
        background: var(--bg-input);
        color: var(--text-secondary);
        font-size: 12px;
        font-family: var(--font-sans);
        cursor: pointer;
        font-weight: 500;
        transition: all var(--transition);
      }
      .filter-btn:hover {
        background: var(--bg-elevated);
        color: var(--text-primary);
      }
      .filter-btn.active {
        background: var(--accent-dim);
        border-color: var(--accent);
        color: var(--accent);
      }

      .new-issue-form {
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .form-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .form-header h3 {
        font-size: 16px;
        font-weight: 700;
      }

      .form-row {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
      }

      .tag-picker {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 4px;
      }

      .tag-chip.selected-tag {
        background: var(--accent-dim);
        border-color: var(--accent);
        color: var(--accent);
      }

      .tag-chip.tag-bug {
        border-color: rgba(239, 68, 68, 0.3);
        color: var(--red);
      }
      .tag-chip.tag-urgent {
        border-color: rgba(236, 72, 153, 0.3);
        color: var(--pink);
      }
      .tag-chip.tag-help {
        border-color: rgba(245, 158, 11, 0.3);
        color: var(--yellow);
      }
      .tag-chip.tag-feature {
        border-color: rgba(6, 182, 212, 0.3);
        color: var(--cyan);
      }
      .tag-chip.tag-question {
        border-color: rgba(59, 130, 246, 0.3);
        color: var(--blue);
      }

      .form-actions {
        display: flex;
        gap: 10px;
        justify-content: flex-end;
      }

      .issues-list {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .issue-card {
        padding: 18px;
        transition: all var(--transition);
      }
      .issue-card.solved {
        border-color: rgba(34, 197, 94, 0.2);
      }

      .issue-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 10px;
      }

      .issue-author {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .author-name {
        font-size: 13px;
        font-weight: 600;
      }
      .issue-time {
        font-size: 11px;
        color: var(--text-muted);
        margin-left: 6px;
      }

      .issue-status {
        font-size: 12px;
        font-weight: 600;
      }

      .issue-title {
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        line-height: 1.4;
        transition: color var(--transition);
      }
      .issue-title:hover {
        color: var(--accent);
      }

      .issue-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid var(--border);
      }

      .issue-left-actions {
        display: flex;
        gap: 8px;
      }
      .issue-right-actions {
        display: flex;
        gap: 8px;
      }

      .issue-expanded {
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .issue-description {
        font-size: 14px;
        line-height: 1.7;
        color: var(--text-secondary);
        white-space: pre-wrap;
      }

      .code-block-wrap {
        position: relative;
      }

      .code-lang {
        font-size: 11px;
        font-family: var(--font-mono);
        color: var(--text-muted);
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-bottom: none;
        padding: 4px 12px;
        border-radius: var(--radius-md) var(--radius-md) 0 0;
        display: inline-block;
      }

      .code-lang + .code-block {
        border-radius: 0 var(--radius-md) var(--radius-md) var(--radius-md);
      }

      .comments-section {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .comments-title {
        font-size: 14px;
        font-weight: 700;
        color: var(--text-secondary);
      }

      .comment-card {
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .comment-card.is-answer {
        border-color: rgba(34, 197, 94, 0.4);
        background: rgba(34, 197, 94, 0.04);
      }

      .answer-mark {
        font-size: 12px;
        font-weight: 700;
        color: var(--green);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .comment-header {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .comment-content {
        font-size: 14px;
        line-height: 1.6;
      }

      .comment-actions {
        display: flex;
        gap: 8px;
        align-items: center;
      }

      .add-comment {
        display: flex;
        gap: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--border);
      }
      .add-comment-form {
        flex: 1;
        display: flex;
        flex-direction: column;
      }
    `,
  ],
})
export class DevIssuesComponent {
  private issueService = inject(IssueService);
  private authService = inject(AuthService);

  user = this.authService.currentUser;
  issues = this.issueService.issues;

  showNewIssueForm = signal(false);
  expandedIssue = signal<string | null>(null);
  statusFilter = signal<IssueStatus | 'all'>('all');
  sort = signal<'newest' | 'upvotes' | 'comments'>('newest');
  toast = signal('');

  newTitle = '';
  newDesc = '';
  newCode = '';
  newLang = '';
  selectedTags = signal<IssueTag[]>([]);
  commentContent: Record<string, string> = {};
  commentCode: Record<string, string> = {};

  availableTags: IssueTag[] = [
    'bug',
    'feature',
    'help',
    'question',
    'discussion',
    'urgent',
  ];

  statuses = Object.entries(STATUS_META).map(([value, meta]) => ({
    value: value as IssueStatus,
    ...meta,
  }));

  filteredIssues = computed(() => {
    let result = this.issues();
    const sf = this.statusFilter();
    if (sf !== 'all') result = result.filter((i) => i.status === sf);

    const s = this.sort();
    if (s === 'upvotes')
      return [...result].sort((a, b) => b.upvotes - a.upvotes);
    if (s === 'comments')
      return [...result].sort((a, b) => b.comments.length - a.comments.length);
    return [...result].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  });

  getStatusMeta(status: IssueStatus) {
    return STATUS_META[status];
  }

  toggleTag(tag: IssueTag): void {
    this.selectedTags.update((tags) =>
      tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag],
    );
  }

  toggleExpanded(id: string): void {
    this.expandedIssue.update((cur) => (cur === id ? null : id));
  }

  submitIssue(): void {
    if (!this.newTitle.trim()) return;
    const u = this.user();
    this.issueService.addIssue(
      this.newTitle,
      this.newDesc,
      this.newCode,
      this.newLang,
      this.selectedTags(),
      u.id,
      u.username,
      u.avatarColor,
      u.avatarEmoji,
    );
    this.newTitle = '';
    this.newDesc = '';
    this.newCode = '';
    this.newLang = '';
    this.selectedTags.set([]);
    this.showNewIssueForm.set(false);
    this.showToast('Issue posted! The dev community is on it. Probably. 🔍');
  }

  addComment(issueId: string): void {
    const content = this.commentContent[issueId];
    if (!content?.trim()) return;
    const u = this.user();
    this.issueService.addComment(
      issueId,
      content,
      this.commentCode[issueId] || '',
      u.id,
      u.username,
      u.avatarColor,
      u.avatarEmoji,
    );
    this.commentContent[issueId] = '';
    this.commentCode[issueId] = '';
    this.showToast("Reply posted! You're a hero. 🦸");
  }

  upvote(issueId: string): void {
    this.issueService.upvoteIssue(issueId);
  }

  upvoteComment(issueId: string, commentId: string): void {
    this.issueService.upvoteComment(issueId, commentId);
  }

  markSolved(issueId: string): void {
    this.issueService.markSolved(issueId);
    this.authService.incrementIssuesSolved();
    this.showToast('Marked as solved! You survived! 🎉');
  }

  markAsAnswer(issueId: string, commentId: string): void {
    this.issueService.markCommentAsAnswer(issueId, commentId);
    this.authService.incrementIssuesSolved();
    this.showToast('Answer marked! Thank that dev with a ⬆️');
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 3500);
  }
}
