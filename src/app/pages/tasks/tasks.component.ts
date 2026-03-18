import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import {
  Task,
  TaskPriority,
  TaskCategory,
  TaskStatus,
} from '../../models/task.model';

const PRIORITY_META: Record<
  TaskPriority,
  { emoji: string; label: string; color: string }
> = {
  high: { emoji: '🔴', label: 'High', color: '#ef4444' },
  medium: { emoji: '🟡', label: 'Medium', color: '#f59e0b' },
  low: { emoji: '🟢', label: 'Low', color: '#22c55e' },
};

const CATEGORY_META: Record<TaskCategory, { emoji: string; label: string }> = {
  work: { emoji: '💼', label: 'Work' },
  personal: { emoji: '🏠', label: 'Personal' },
  health: { emoji: '💪', label: 'Health' },
  learning: { emoji: '📚', label: 'Learning' },
  other: { emoji: '🎲', label: 'Other' },
};

const PRODUCTIVITY_MSGS: Record<string, string> = {
  '0': "0%? That's... a choice. 😅",
  '25': '25%! Better than yesterday probably! 🌱',
  '50': 'Halfway there! Living on a prayer! 🙌',
  '75': "75%! You're basically superhuman. Almost. 🚀",
  '100': '100%?! ARE YOU EVEN HUMAN?! 🤯🏆',
};

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="tasks-page">
      <!-- Header -->
      <div class="tasks-header glass-card">
        <div>
          <h1 class="page-title">⚡ Task Command Center</h1>
          <p class="page-subtitle">Get stuff done. Or at least pretend to.</p>
        </div>
        <div class="view-toggle">
          <button
            class="toggle-btn"
            [class.active]="viewMode() === 'simple'"
            (click)="viewMode.set('simple')"
          >
            📋 Simple Mode
          </button>
          <button
            class="toggle-btn"
            [class.active]="viewMode() === 'kanban'"
            (click)="viewMode.set('kanban')"
          >
            🗂️ Kanban Mode
          </button>
        </div>
      </div>

      <!-- Progress Summary -->
      <div class="progress-card glass-card">
        <div class="progress-info">
          <div class="progress-label">
            <span class="progress-percent" [style.color]="progressColor()"
              >{{ completionPct() }}%</span
            >
            <span class="text-secondary">Tasks Complete</span>
          </div>
          <div class="progress-message">{{ progressMessage() }}</div>
        </div>
        <div class="progress-bar" style="height: 10px;">
          <div
            class="progress-bar-fill"
            [style.width]="completionPct() + '%'"
            [style.background]="progressGradient()"
          ></div>
        </div>
        <div class="progress-counts">
          <span>{{ taskService.completedCount() }} done</span>
          <span
            >{{
              taskService.totalCount() - taskService.completedCount()
            }}
            remaining</span
          >
        </div>
      </div>

      <!-- Add Task -->
      <div class="add-task-card glass-card">
        <h3>➕ New Task</h3>
        <div class="add-task-form">
          <input
            class="form-input"
            [(ngModel)]="newTaskTitle"
            placeholder="What needs to get done? (be honest 🙊)"
            (keyup.enter)="addTask()"
          />
          <select
            class="form-select"
            [(ngModel)]="newPriority"
            style="width:auto;"
          >
            @for (p of priorities; track p.value) {
              <option [value]="p.value">{{ p.emoji }} {{ p.label }}</option>
            }
          </select>
          <select
            class="form-select"
            [(ngModel)]="newCategory"
            style="width:auto;"
          >
            @for (c of categories; track c.value) {
              <option [value]="c.value">{{ c.emoji }} {{ c.label }}</option>
            }
          </select>
          <button
            class="btn btn-primary"
            (click)="addTask()"
            [disabled]="!newTaskTitle.trim()"
          >
            <span class="material-icons-round icon-sm">add</span>
            Add
          </button>
        </div>
      </div>

      <!-- Toast -->
      @if (toast()) {
        <div class="toast-container">
          <div class="toast success animate-bounceIn">🎉 {{ toast() }}</div>
        </div>
      }

      <!-- Simple Mode -->
      @if (viewMode() === 'simple') {
        <div class="simple-view">
          @for (cat of categories; track cat.value) {
            @if (tasksByCategory(cat.value).length > 0) {
              <div class="task-category-group glass-card">
                <div class="category-header">
                  <span>{{ cat.emoji }} {{ cat.label }}</span>
                  <span class="badge badge-muted">{{
                    tasksByCategory(cat.value).length
                  }}</span>
                </div>
                @for (task of tasksByCategory(cat.value); track task.id) {
                  <div class="task-item" [class.completed]="task.completed">
                    <button
                      class="task-checkbox"
                      (click)="toggleTask(task.id)"
                      [class.checked]="task.completed"
                    >
                      @if (task.completed) {
                        <span class="material-icons-round icon-sm">check</span>
                      }
                    </button>
                    <div class="task-content">
                      <div class="task-title">{{ task.title }}</div>
                    </div>
                    <span
                      class="priority-dot"
                      [style.background]="getPriorityMeta(task.priority).color"
                      [title]="getPriorityMeta(task.priority).label"
                    ></span>
                    <button class="btn-icon" (click)="deleteTask(task.id)">
                      <span class="material-icons-round icon-sm">close</span>
                    </button>
                  </div>
                }
              </div>
            }
          }
          @if (taskService.totalCount() === 0) {
            <div class="empty-state">
              <div class="empty-icon">🎉</div>
              <h3>Nothing here!</h3>
              <p>Add your first task. We promise it won't bite. Probably.</p>
            </div>
          }
        </div>
      }

      <!-- Kanban Mode -->
      @if (viewMode() === 'kanban') {
        <div class="kanban-board">
          @for (col of kanbanColumns; track col.status) {
            <div class="kanban-col glass-card">
              <div class="kanban-col-header" [style.border-color]="col.color">
                <span>{{ col.emoji }} {{ col.label }}</span>
                <span class="badge badge-muted">{{
                  tasksByStatus(col.status).length
                }}</span>
              </div>
              <div class="kanban-tasks">
                @for (task of tasksByStatus(col.status); track task.id) {
                  <div class="kanban-card animate-fadeIn">
                    <div class="kanban-card-title">{{ task.title }}</div>
                    <div class="kanban-card-meta flex items-center gap-2 mt-2">
                      <span
                        class="badge"
                        [class]="'badge-' + getCategoryColor(task.category)"
                      >
                        {{ getCategoryEmoji(task.category) }}
                        {{ task.category }}
                      </span>
                      <span
                        class="priority-dot"
                        [style.background]="
                          getPriorityMeta(task.priority).color
                        "
                      ></span>
                    </div>
                    <div class="kanban-card-actions mt-2">
                      @if (col.status !== 'todo') {
                        <button
                          class="btn btn-ghost btn-sm"
                          (click)="moveTask(task.id, getPrevStatus(col.status))"
                        >
                          ← Back
                        </button>
                      }
                      @if (col.status !== 'done') {
                        <button
                          class="btn btn-primary btn-sm"
                          (click)="moveTask(task.id, getNextStatus(col.status))"
                        >
                          Next →
                        </button>
                      }
                      <button class="btn-icon" (click)="deleteTask(task.id)">
                        <span class="material-icons-round icon-sm"
                          >delete_outline</span
                        >
                      </button>
                    </div>
                  </div>
                }
                @if (tasksByStatus(col.status).length === 0) {
                  <div class="kanban-empty">Drop tasks here 👇</div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .tasks-page {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .tasks-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 24px;
        flex-wrap: wrap;
        gap: 12px;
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

      .view-toggle {
        display: flex;
        gap: 6px;
      }
      .toggle-btn {
        padding: 8px 16px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border);
        background: var(--bg-input);
        color: var(--text-secondary);
        font-size: 13px;
        font-family: var(--font-sans);
        cursor: pointer;
        font-weight: 500;
        transition: all var(--transition);
      }
      .toggle-btn.active {
        background: var(--accent-dim);
        border-color: var(--accent);
        color: var(--accent);
      }

      .progress-card {
        padding: 16px 24px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .progress-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .progress-label {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .progress-percent {
        font-size: 28px;
        font-weight: 900;
      }
      .progress-message {
        font-size: 13px;
        color: var(--text-secondary);
        font-style: italic;
      }

      .progress-counts {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: var(--text-muted);
      }

      .add-task-card {
        padding: 16px 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .add-task-card h3 {
        font-size: 15px;
        font-weight: 700;
      }
      .add-task-form {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }
      .add-task-form .form-input {
        flex: 1;
        min-width: 200px;
      }
      .add-task-form .form-select {
        background: var(--bg-input);
      }

      /* Simple View */
      .simple-view {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .task-category-group {
        padding: 16px;
      }

      .category-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 700;
        font-size: 14px;
        margin-bottom: 12px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--border);
      }

      .task-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.04);
        transition: opacity var(--transition);
      }
      .task-item:last-child {
        border-bottom: none;
      }
      .task-item.completed {
        opacity: 0.5;
      }
      .task-item.completed .task-title {
        text-decoration: line-through;
      }

      .task-checkbox {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        border: 2px solid var(--border);
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all var(--transition);
        flex-shrink: 0;
        color: white;
      }
      .task-checkbox.checked {
        background: var(--accent);
        border-color: var(--accent);
      }
      .task-checkbox:hover {
        border-color: var(--accent);
      }

      .task-content {
        flex: 1;
      }
      .task-title {
        font-size: 14px;
        font-weight: 500;
      }

      .priority-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      /* Kanban */
      .kanban-board {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 14px;
      }

      @media (max-width: 1100px) {
        .kanban-board {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      .kanban-col {
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 200px;
      }

      .kanban-col-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 700;
        font-size: 13px;
        padding-bottom: 10px;
        border-bottom: 2px solid;
      }

      .kanban-tasks {
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex: 1;
      }

      .kanban-card {
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 12px;
        transition: all var(--transition);
      }
      .kanban-card:hover {
        border-color: var(--border-hover);
        transform: translateY(-2px);
        box-shadow: var(--shadow-sm);
      }

      .kanban-card-title {
        font-size: 13px;
        font-weight: 500;
        line-height: 1.4;
      }

      .kanban-card-actions {
        display: flex;
        gap: 6px;
        align-items: center;
        flex-wrap: wrap;
      }

      .kanban-empty {
        text-align: center;
        padding: 20px;
        color: var(--text-muted);
        font-size: 12px;
        border: 1px dashed var(--border);
        border-radius: var(--radius-md);
      }
    `,
  ],
})
export class TasksComponent {
  taskService = inject(TaskService);
  private authService = inject(AuthService);

  viewMode = signal<'simple' | 'kanban'>('simple');
  newTaskTitle = '';
  newPriority: TaskPriority = 'medium';
  newCategory: TaskCategory = 'work';
  toast = signal('');

  priorities = Object.entries(PRIORITY_META).map(([value, meta]) => ({
    value: value as TaskPriority,
    ...meta,
  }));
  categories = Object.entries(CATEGORY_META).map(([value, meta]) => ({
    value: value as TaskCategory,
    ...meta,
  }));

  kanbanColumns = [
    {
      status: 'todo' as TaskStatus,
      label: 'Backlog',
      emoji: '📋',
      color: '#5a5a75',
    },
    {
      status: 'inprogress' as TaskStatus,
      label: 'In Progress',
      emoji: '⚡',
      color: '#3b82f6',
    },
    {
      status: 'testing' as TaskStatus,
      label: 'Testing',
      emoji: '🧪',
      color: '#f59e0b',
    },
    {
      status: 'done' as TaskStatus,
      label: 'Done!',
      emoji: '✅',
      color: '#22c55e',
    },
  ];

  completionPct = this.taskService.completionPercent;

  progressMessage = computed(() => {
    const pct = this.completionPct();
    if (pct === 100) return PRODUCTIVITY_MSGS['100'];
    if (pct >= 75) return PRODUCTIVITY_MSGS['75'];
    if (pct >= 50) return PRODUCTIVITY_MSGS['50'];
    if (pct >= 25) return PRODUCTIVITY_MSGS['25'];
    return PRODUCTIVITY_MSGS['0'];
  });

  progressColor = computed(() => {
    const pct = this.completionPct();
    if (pct === 100) return '#22c55e';
    if (pct >= 75) return '#7c5af3';
    if (pct >= 50) return '#3b82f6';
    if (pct >= 25) return '#f59e0b';
    return '#ef4444';
  });

  progressGradient = computed(() => {
    const pct = this.completionPct();
    if (pct === 100) return 'linear-gradient(90deg, #22c55e, #06b6d4)';
    if (pct >= 50) return 'linear-gradient(90deg, #7c5af3, #3b82f6)';
    return 'linear-gradient(90deg, #ef4444, #f59e0b)';
  });

  tasksByCategory(category: TaskCategory): Task[] {
    return this.taskService.tasks().filter((t) => t.category === category);
  }

  tasksByStatus(status: TaskStatus): Task[] {
    return this.taskService.tasks().filter((t) => t.status === status);
  }

  getPriorityMeta(priority: TaskPriority) {
    return PRIORITY_META[priority];
  }
  getCategoryEmoji(category: TaskCategory) {
    return CATEGORY_META[category].emoji;
  }
  getCategoryColor(category: TaskCategory): string {
    const map: Record<TaskCategory, string> = {
      work: 'blue',
      personal: 'pink',
      health: 'green',
      learning: 'cyan',
      other: 'muted',
    };
    return map[category];
  }

  getNextStatus(current: TaskStatus): TaskStatus {
    const order: TaskStatus[] = ['todo', 'inprogress', 'testing', 'done'];
    const idx = order.indexOf(current);
    return order[Math.min(idx + 1, order.length - 1)];
  }

  getPrevStatus(current: TaskStatus): TaskStatus {
    const order: TaskStatus[] = ['todo', 'inprogress', 'testing', 'done'];
    const idx = order.indexOf(current);
    return order[Math.max(idx - 1, 0)];
  }

  addTask(): void {
    if (!this.newTaskTitle.trim()) return;
    this.taskService.addTask(
      this.newTaskTitle,
      this.newPriority,
      this.newCategory,
      this.authService.currentUser().id,
    );
    this.newTaskTitle = '';
  }

  toggleTask(taskId: string): void {
    const msg = this.taskService.toggleComplete(taskId);
    if (msg) {
      this.authService.incrementTasksCompleted();
      this.showToast(msg);
    }
  }

  moveTask(taskId: string, status: TaskStatus): void {
    this.taskService.updateStatus(taskId, status);
    if (status === 'done') {
      this.authService.incrementTasksCompleted();
      this.showToast(this.taskService.getRandomEncouragement());
    }
  }

  deleteTask(taskId: string): void {
    this.taskService.deleteTask(taskId);
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 3500);
  }
}
