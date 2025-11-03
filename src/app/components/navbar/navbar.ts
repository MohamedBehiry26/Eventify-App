import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive   } from '@angular/router';
import { AuthService } from '../../services/auth';
import { User } from '@supabase/supabase-js';
import { supabase } from '../../supabase.client';
import { Subscription } from 'rxjs';
import { RealtimeService } from '../../services/realtime';
import { DatabaseService } from '../../services/database';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink ,RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class Navbar implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private router = inject(Router);
  private realtimeService = inject(RealtimeService);
  private dbService = inject(DatabaseService);
  private toastr = inject(ToastrService);

  currentUser: User | null = null;
  userRole: 'organizer' | 'participant' | null = null;
  unreadNotificationsCount: number = 0;

  isDropdownOpen: boolean = false;
  notificationsList: any[] | null = null;

  private notificationSubscription!: Subscription;
  private authSubscription: any;

  get readNotificationsCount(): number {
      return this.notificationsList?.filter(n => n.is_read).length || 0;
  }

  async ngOnInit() {
    this.checkUserState();

    this.authSubscription = supabase.auth.onAuthStateChange(() => {
        this.checkUserState();
    });

    this.notificationSubscription = this.realtimeService.newRegistration$.subscribe(() => {
        if (this.currentUser && this.userRole === 'organizer') {
            this.updateNotificationCount(this.currentUser.id);
        }
    });
  }

  ngOnDestroy() {
    if (this.notificationSubscription) {
        this.notificationSubscription.unsubscribe();
    }
    if (this.authSubscription && this.authSubscription.data?.subscription?.unsubscribe) {
        this.authSubscription.data.subscription.unsubscribe();
    }
  }

  async checkUserState() {
    this.currentUser = await this.authService.getCurrentUser();
    if (this.currentUser) {
        const userData = await this.authService.getUserData(this.currentUser.id);
        if (userData) {
            this.userRole = userData.role as 'organizer' | 'participant';
            this.unreadNotificationsCount = userData.notificationCount;
        }
    } else {
        this.userRole = null;
        this.unreadNotificationsCount = 0;
    }
  }

  async updateNotificationCount(userId: string) {
      const userData = await this.authService.getUserData(userId);
      if (userData) {
        this.unreadNotificationsCount = userData.notificationCount;
      }
  }

  async toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;

    if (this.isDropdownOpen && this.currentUser) {
        this.notificationsList = await this.dbService.getNotifications(this.currentUser.id);

        await this.dbService.markNotificationsAsRead(this.currentUser.id);

        this.unreadNotificationsCount = 0;
    }
  }

  async onDeleteSingleNotification(notificationId: number) {
      if (!this.currentUser) return;
      const success = await this.dbService.deleteNotification(notificationId);
      if (success) {
          this.toastr.success('Notification deleted.', 'Done');

          if (this.notificationsList) {
              this.notificationsList = this.notificationsList.filter(note => note.id !== notificationId);
          }
      } else {
          this.toastr.error('Failed to delete notification.', 'Error');
      }
  }

  async onClearReadNotifications() {
      if (!this.currentUser || !this.notificationsList) return;

      const success = await this.dbService.deleteReadNotifications(this.currentUser.id);

      if (success) {
          this.toastr.success('Read notifications cleared!', 'Cleaned Up');
          this.notificationsList = this.notificationsList.filter(note => !note.is_read);
      } else {
          this.toastr.error('Failed to clear read notifications.', 'Error');
      }
  }

  navigateToManagement(eventId: number) {
      this.isDropdownOpen = false;
      this.router.navigate(['/manage', eventId]);
  }

  async onLogout() {
    await this.authService.signOut();
    this.router.navigate(['/login']);
  }
}
