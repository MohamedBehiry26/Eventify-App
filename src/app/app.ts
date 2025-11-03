import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './components/navbar/navbar';
import { Footer } from './components/footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar , Footer],
  template: `
    <div class="app-wrapper">
      <app-navbar></app-navbar>
      <main class="content-area">
        <router-outlet></router-outlet>
      </main>
      <app-footer></app-footer>
    </div>
  `,
  styles: [`
    .app-wrapper {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: var(--bg-light, #f4f6f9);
    }
    .content-area {
      flex-grow: 1;
      padding-top: 20px;
      padding-bottom: 20px;
    }
  `]
})
export class App {
  // ...
}
