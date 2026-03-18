import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SidebarComponent],
  template: `
    <app-navbar></app-navbar>
    <div class="app-layout">
      <app-sidebar></app-sidebar>
      <main class="main-content">
        <div class="content-wrapper">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .app-layout {
        display: flex;
        padding-top: 60px;
        min-height: 100vh;
      }

      .main-content {
        flex: 1;
        margin-left: 260px;
        min-height: calc(100vh - 60px);
      }

      .content-wrapper {
        max-width: 860px;
        margin: 0 auto;
        padding: 24px 24px;
      }

      @media (max-width: 900px) {
        .main-content {
          margin-left: 0;
        }
        .content-wrapper {
          padding: 16px;
        }
      }
    `,
  ],
})
export class AppComponent {}
