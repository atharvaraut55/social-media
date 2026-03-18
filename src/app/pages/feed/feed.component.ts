import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../services/post.service';
import { AuthService } from '../../services/auth.service';
import { Post, PostCategory, PostReactions } from '../../models/post.model';
import { DatePipe } from '@angular/common';

const CATEGORY_META: Record<
  PostCategory,
  { emoji: string; label: string; color: string }
> = {
  win: { emoji: '💪', label: 'Productivity Win', color: '#22c55e' },
  struggle: { emoji: '😭', label: 'Struggle Bus', color: '#ef4444' },
  humor: { emoji: '🤣', label: 'Dev Humor', color: '#f59e0b' },
  tip: { emoji: '💡', label: 'Pro Tip', color: '#06b6d4' },
  question: { emoji: '🤔', label: 'Question', color: '#7c5af3' },
};

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="feed-page">
      <!-- Create Post -->
      <div class="create-post glass-card">
        <div class="create-post-header">
          <div
            class="avatar-placeholder avatar-md"
            [style.background]="user().avatarColor"
          >
            {{ user().avatarEmoji }}
          </div>
          <textarea
            class="form-textarea create-textarea"
            [(ngModel)]="newPostContent"
            placeholder="What's your productivity story today? Share a win, a struggle, or your best terrible joke... 🎭"
            rows="3"
          ></textarea>
        </div>

        <div class="create-post-footer">
          <div class="category-picker">
            @for (cat of categories; track cat.value) {
              <button
                class="cat-btn"
                [class.selected]="selectedCategory() === cat.value"
                (click)="selectedCategory.set(cat.value)"
                [title]="cat.label"
              >
                {{ cat.emoji }} {{ cat.label }}
              </button>
            }
          </div>
          <div class="create-post-actions">
            <div class="tag-input-wrap">
              <span class="material-icons-round icon-sm text-muted">#</span>
              <input
                class="form-input tag-input"
                [(ngModel)]="tagInput"
                placeholder="tags, comma-separated"
              />
            </div>
            <button
              class="btn btn-primary"
              (click)="createPost()"
              [disabled]="!newPostContent.trim()"
            >
              <span class="material-icons-round icon-sm">send</span>Post It
            </button>
          </div>
        </div>
      </div>

      <!-- Toast -->
      @if (toast()) {
        <div class="toast-container">
          <div class="toast success animate-slideIn">✅ {{ toast() }}</div>
        </div>
      }

      <!-- Feed Filter -->
      <div class="feed-filters">
        <button
          class="filter-btn"
          [class.active]="activeFilter() === 'all'"
          (click)="activeFilter.set('all')"
        >
          All Posts
        </button>
        @for (cat of categories; track cat.value) {
          <button
            class="filter-btn"
            [class.active]="activeFilter() === cat.value"
            (click)="activeFilter.set(cat.value)"
          >
            {{ cat.emoji }} {{ cat.label }}
          </button>
        }
      </div>

      <!-- Posts List -->
      <div class="posts-list">
        @for (post of filteredPosts(); track post.id) {
          <div class="post-card glass-card animate-fadeIn">
            <!-- Post Header -->
            <div class="post-header">
              <div class="post-author">
                <div
                  class="avatar-placeholder avatar-md"
                  [style.background]="post.authorColor"
                >
                  {{ post.authorEmoji }}
                </div>
                <div>
                  <div class="post-author-name">
                    {{ post.authorName }}
                    <span class="role-chip" [class]="post.authorRole">{{
                      post.authorRole
                    }}</span>
                  </div>
                  <div class="post-time">
                    {{ post.createdAt | date: 'short' }}
                  </div>
                </div>
              </div>
              <div
                class="post-category"
                [style.color]="getCategoryMeta(post.category).color"
              >
                {{ getCategoryMeta(post.category).emoji }}
                {{ getCategoryMeta(post.category).label }}
              </div>
            </div>

            <!-- Post Content -->
            <div class="post-content">{{ post.content }}</div>

            @if (post.tags.length > 0) {
              <div class="post-tags flex gap-1 wrap">
                @for (tag of post.tags; track tag) {
                  <span class="tag-chip">#{{ tag }}</span>
                }
              </div>
            }

            <!-- Actions Row -->
            <div class="post-actions">
              <div class="reactions flex gap-2 wrap">
                <button
                  class="reaction-btn"
                  [class.reacted]="post.userReacted['fire']"
                  (click)="react(post.id, 'fire')"
                >
                  🔥 <span>{{ post.reactions.fire }}</span>
                </button>
                <button
                  class="reaction-btn"
                  [class.reacted]="post.userReacted['bulb']"
                  (click)="react(post.id, 'bulb')"
                >
                  💡 <span>{{ post.reactions.bulb }}</span>
                </button>
                <button
                  class="reaction-btn"
                  [class.reacted]="post.userReacted['laugh']"
                  (click)="react(post.id, 'laugh')"
                >
                  🤣 <span>{{ post.reactions.laugh }}</span>
                </button>
                <button
                  class="reaction-btn"
                  [class.reacted]="post.userReacted['alien']"
                  (click)="react(post.id, 'alien')"
                >
                  👾 <span>{{ post.reactions.alien }}</span>
                </button>
              </div>
              <div class="post-meta-right">
                <!-- Comment toggle button -->
                <button
                  class="comment-toggle-btn"
                  [class.active]="expandedPost() === post.id"
                  (click)="toggleComments(post.id)"
                  title="View Comments"
                >
                  <span class="material-icons-round icon-sm">{{
                    expandedPost() === post.id
                      ? 'chat_bubble'
                      : 'chat_bubble_outline'
                  }}</span>
                  <span
                    >{{ post.comments.length }}
                    {{
                      post.comments.length === 1 ? 'comment' : 'comments'
                    }}</span
                  >
                </button>
                @if (post.authorId === user().id) {
                  <button
                    class="btn-icon"
                    (click)="deletePost(post.id)"
                    title="Delete post"
                  >
                    <span class="material-icons-round icon-sm"
                      >delete_outline</span
                    >
                  </button>
                }
              </div>
            </div>

            <!-- Expandable Comment Section -->
            @if (expandedPost() === post.id) {
              <div class="comments-panel animate-fadeIn">
                <div class="comments-divider"></div>

                <!-- Existing Comments -->
                @if (post.comments.length > 0) {
                  <div class="comments-list">
                    @for (comment of post.comments; track comment.id) {
                      <div class="comment-item animate-slideIn">
                        <div
                          class="avatar-placeholder"
                          style="width:32px;height:32px;font-size:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;"
                          [style.background]="comment.authorColor"
                        >
                          {{ comment.authorEmoji }}
                        </div>
                        <div class="comment-body">
                          <div class="comment-meta">
                            <span class="comment-author">{{
                              comment.authorName
                            }}</span>
                            <span class="comment-time">{{
                              comment.createdAt | date: 'short'
                            }}</span>
                          </div>
                          <div class="comment-text">{{ comment.content }}</div>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="no-comments">
                    <span>🦗</span> No comments yet. Be the first to say
                    something (anything)!
                  </div>
                }

                <!-- Add Comment Form -->
                <div class="add-comment-row">
                  <div
                    class="avatar-placeholder"
                    style="width:32px;height:32px;font-size:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;"
                    [style.background]="user().avatarColor"
                  >
                    {{ user().avatarEmoji }}
                  </div>
                  <div class="add-comment-input-wrap">
                    <input
                      class="form-input comment-input"
                      [(ngModel)]="commentDraft[post.id]"
                      [placeholder]="'Reply as ' + user().username + '...'"
                      (keyup.enter)="submitComment(post.id)"
                    />
                    <button
                      class="btn btn-primary btn-sm comment-submit-btn"
                      (click)="submitComment(post.id)"
                      [disabled]="!commentDraft[post.id]?.trim()"
                    >
                      <span class="material-icons-round icon-sm">send</span>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        } @empty {
          <div class="empty-state">
            <div class="empty-icon">🦗</div>
            <h3>Crickets... 🦗</h3>
            <p>
              No posts here yet. Be the first to share something (anything). We
              don't judge. Much.
            </p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .feed-page {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .create-post {
        padding: 16px;
      }

      .create-post-header {
        display: flex;
        gap: 12px;
        margin-bottom: 12px;
      }

      .create-textarea {
        flex: 1;
        background: var(--bg-input);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 12px;
        color: var(--text-primary);
        font-family: var(--font-sans);
        font-size: 14px;
        line-height: 1.6;
        resize: none;
        transition: border-color var(--transition);
        outline: none;
      }
      .create-textarea:focus {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-dim);
      }
      .create-textarea::placeholder {
        color: var(--text-muted);
      }

      .create-post-footer {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .category-picker {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }

      .cat-btn {
        padding: 5px 12px;
        border-radius: var(--radius-full);
        border: 1px solid var(--border);
        background: var(--bg-input);
        color: var(--text-secondary);
        font-size: 12px;
        font-family: var(--font-sans);
        cursor: pointer;
        transition: all var(--transition);
      }
      .cat-btn:hover {
        background: var(--bg-elevated);
        color: var(--text-primary);
      }
      .cat-btn.selected {
        background: var(--accent-dim);
        border-color: var(--accent);
        color: var(--accent);
      }

      .create-post-actions {
        display: flex;
        gap: 10px;
        align-items: center;
      }

      .tag-input-wrap {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 6px;
        background: var(--bg-input);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 0 12px;
      }
      .tag-input {
        border: none;
        background: transparent;
        padding: 8px 0;
        font-size: 13px;
      }
      .tag-input:focus {
        box-shadow: none;
      }

      .feed-filters {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }

      .filter-btn {
        padding: 7px 16px;
        border-radius: var(--radius-full);
        border: 1px solid var(--border);
        background: var(--bg-card);
        color: var(--text-secondary);
        font-size: 13px;
        font-family: var(--font-sans);
        font-weight: 500;
        cursor: pointer;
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

      .posts-list {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .post-card {
        padding: 18px;
      }

      .post-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 12px;
      }

      .post-author {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .post-author-name {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .role-chip {
        font-size: 10px;
        padding: 2px 6px;
        border-radius: var(--radius-full);
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .role-chip.developer {
        background: var(--accent-dim);
        color: var(--accent);
      }
      .role-chip.user {
        background: var(--green-dim);
        color: var(--green);
      }
      .role-chip.both {
        background: var(--cyan-dim);
        color: var(--cyan);
      }

      .post-time {
        font-size: 12px;
        color: var(--text-muted);
      }
      .post-category {
        font-size: 12px;
        font-weight: 600;
      }

      .post-content {
        font-size: 15px;
        line-height: 1.7;
        color: var(--text-primary);
        margin-bottom: 12px;
        white-space: pre-wrap;
      }

      .post-tags {
        margin-bottom: 12px;
      }

      .post-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 12px;
        border-top: 1px solid var(--border);
      }

      .post-meta-right {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      /* Comment toggle button */
      .comment-toggle-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: var(--radius-full);
        border: 1px solid var(--border);
        background: transparent;
        color: var(--text-secondary);
        font-size: 13px;
        font-family: var(--font-sans);
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition);
      }
      .comment-toggle-btn:hover {
        background: var(--bg-elevated);
        border-color: var(--border-hover);
        color: var(--text-primary);
      }
      .comment-toggle-btn.active {
        background: var(--accent-dim);
        border-color: var(--accent);
        color: var(--accent);
      }

      /* Comments Panel */
      .comments-panel {
        margin-top: 14px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .comments-divider {
        height: 1px;
        background: var(--border);
      }

      .comments-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .comment-item {
        display: flex;
        gap: 10px;
        align-items: flex-start;
      }

      .comment-body {
        flex: 1;
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 10px 14px;
      }

      .comment-meta {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 4px;
      }

      .comment-author {
        font-size: 13px;
        font-weight: 700;
        color: var(--text-primary);
      }

      .comment-time {
        font-size: 11px;
        color: var(--text-muted);
      }

      .comment-text {
        font-size: 14px;
        line-height: 1.6;
        color: var(--text-secondary);
      }

      .no-comments {
        text-align: center;
        padding: 16px;
        font-size: 13px;
        color: var(--text-muted);
        font-style: italic;
        background: var(--bg-elevated);
        border-radius: var(--radius-md);
        border: 1px dashed var(--border);
      }

      /* Add Comment Row */
      .add-comment-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .add-comment-input-wrap {
        flex: 1;
        display: flex;
        gap: 8px;
        align-items: center;
      }

      .comment-input {
        flex: 1;
        padding: 9px 14px;
        font-size: 14px;
        border-radius: var(--radius-full);
      }

      .comment-submit-btn {
        padding: 9px 14px;
        border-radius: var(--radius-full);
        flex-shrink: 0;
      }
    `,
  ],
})
export class FeedComponent {
  private postService = inject(PostService);
  private authService = inject(AuthService);

  user = this.authService.currentUser;
  posts = this.postService.posts;

  newPostContent = '';
  tagInput = '';
  selectedCategory = signal<PostCategory>('win');
  activeFilter = signal<PostCategory | 'all'>('all');
  expandedPost = signal<string | null>(null);
  toast = signal('');

  /** Per-post comment draft text */
  commentDraft: Record<string, string> = {};

  categories = Object.entries(CATEGORY_META).map(([value, meta]) => ({
    value: value as PostCategory,
    ...meta,
  }));

  filteredPosts = computed(() => {
    const filter = this.activeFilter();
    const posts = this.posts();
    if (filter === 'all') return posts;
    return posts.filter((p) => p.category === filter);
  });

  getCategoryMeta(category: PostCategory) {
    return CATEGORY_META[category];
  }

  toggleComments(postId: string): void {
    this.expandedPost.update((cur) => (cur === postId ? null : postId));
  }

  createPost(): void {
    if (!this.newPostContent.trim()) return;
    const tags = this.tagInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const u = this.user();
    this.postService.addPost(
      this.newPostContent,
      this.selectedCategory(),
      tags,
      u.id,
      u.username,
      u.avatarColor,
      u.avatarEmoji,
      u.role,
    );
    this.authService.incrementPostsCount();
    this.newPostContent = '';
    this.tagInput = '';
    this.showToast("Post shared! You're basically famous now. 🌟");
  }

  submitComment(postId: string): void {
    const content = this.commentDraft[postId]?.trim();
    if (!content) return;
    const u = this.user();
    this.postService.addComment(
      postId,
      content,
      u.id,
      u.username,
      u.avatarColor,
      u.avatarEmoji,
    );
    this.commentDraft[postId] = '';
  }

  react(postId: string, reaction: keyof PostReactions): void {
    this.postService.react(postId, reaction);
  }

  deletePost(postId: string): void {
    this.postService.deletePost(postId);
    if (this.expandedPost() === postId) this.expandedPost.set(null);
    this.showToast('Post deleted. It never existed. 🫥');
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 3000);
  }
}
