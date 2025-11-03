import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../services/auth';
import { DatabaseService } from '../../services/database';
import { Event } from '../../models/event.model';

@Component({
  selector: 'app-organizer-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './organizer-dashboard.html',
  styleUrls: ['./organizer-dashboard.css']
})
export class OrganizerDashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private dbService = inject(DatabaseService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  isCreating: boolean = false;
  myEvents: Event[] = [];
  currentUserId!: string;

  eventForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    event_date: ['', Validators.required],
    location: ['', Validators.required],
  });

  async ngOnInit() {
    const user = await this.authService.getCurrentUser();
    if (user) {
      this.currentUserId = user.id;
      this.loadMyEvents();
    } else {
      this.router.navigate(['/login']);
    }
  }

  async loadMyEvents() {
    const events = await this.dbService.getOrganizerEvents(this.currentUserId);
    if (events) {
      this.myEvents = events;
    } else {
      this.toastr.error('Failed to load your events.', 'Data Error');
    }
  }

  async onCreateEvent() {
    if (this.eventForm.invalid) return;

    const success = await this.dbService.createEvent(this.eventForm.value, this.currentUserId);

    if (success) {
      this.toastr.success('Event published successfully!', 'Success');
      this.eventForm.reset();
      this.isCreating = false;
      this.loadMyEvents();
    } else {
      this.toastr.error('Failed to publish event. Please try again.', 'Error');
    }
  }

  async onDeleteEvent(eventId: number, eventTitle: string) {
    if (!confirm(`Are you sure you want to delete the event: "${eventTitle}"? This action cannot be undone.`)) {
      return;
    }

    const success = await this.dbService.deleteEvent(eventId);
    if (success) {
      this.toastr.success(`Event "${eventTitle}" deleted successfully.`, 'Deleted');
      this.loadMyEvents();
    } else {
      this.toastr.error('Failed to delete event. Check database security rules.', 'Error');
    }
  }

  viewRegistrations(eventId: number) {
    this.router.navigate(['/manage', eventId]);
  }

  async onLogout() {
    await this.authService.signOut();
    this.router.navigate(['/login']);
  }
}
