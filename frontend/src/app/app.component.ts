import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="header">
      <div class="container">
        <a routerLink="/" class="logo">Ads Management</a>
        <nav>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">List</a>
          <a routerLink="/new" routerLinkActive="active">New Ad</a>
        </nav>
      </div>
    </header>
    <main class="main">
      <div class="container">
        <router-outlet />
      </div>
    </main>
  `,
  styles: [`
    .header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 0.75rem 0;
    }
    .header .container {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .logo {
      font-weight: 700;
      font-size: 1.25rem;
      color: var(--text);
      text-decoration: none;
    }
    .logo:hover { text-decoration: none; opacity: 0.9; }
    nav { display: flex; gap: 1.5rem; }
    nav a {
      color: var(--muted);
      text-decoration: none;
      font-weight: 500;
    }
    nav a:hover, nav a.active { color: var(--accent); }
    .main { padding: 2rem 0; }
  `],
})
export class AppComponent {}
