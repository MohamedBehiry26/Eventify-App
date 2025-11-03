import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/event-list/event-list').then(m => m.EventListComponent),
    title: 'Upcoming Events'
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login').then(m => m.LoginComponent),
    title: 'Login'
  },
  {
    path: 'signup',
    loadComponent: () => import('./components/signup/signup').then(m => m.SignupComponent),
    title: 'Sign Up'
  },
  {
    path: 'event/:id',
    loadComponent: () => import('./components/event-details/event-details').then(m => m.EventDetailsComponent),
    title: 'Event Details'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/organizer-dashboard/organizer-dashboard').then(m => m.OrganizerDashboardComponent),
    canActivate: [authGuard],
    data: { requiredRole: 'organizer' },
    title: 'Organizer Dashboard'
  },

  {
    path: 'manage/:id',
    loadComponent: () => import('./components/event-management/event-management').then(m => m.EventManagementComponent),
    canActivate: [authGuard],
    data: { requiredRole: 'organizer' },
    title: 'Event Management'
  },

  {
    path: 'profile',
    loadComponent: () => import('./components/profile/profile').then(m => m.Profile),
    canActivate: [authGuard], 
    title: 'User Profile'
},

  { path: '**', redirectTo: '' }
];
