import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatabaseService } from '../../services/database';
import { Event } from '../../models/event.model';
import { RealtimeService } from '../../services/realtime';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-event-management',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './event-management.html',
  styleUrls: ['./event-management.css']
})
export class EventManagementComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private dbService = inject(DatabaseService);
  private realtimeService = inject(RealtimeService);

  eventId!: number;
  event: Event | null = null;
  registrations: any[] | null = null;
  isLoading: boolean = true;

  attendanceStats: { totalRegistered: number, totalAttended: number } | null = null;
  attendancePercentage: number = 0;
  feedbackList: any[] | null = null;
  averageRating: number | null = null;

  private registrationSubscription!: Subscription;
  private feedbackSubscription!: Subscription;

  async ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.eventId = +id;
        this.loadEventData(this.eventId);
      }
    });

    this.registrationSubscription = this.realtimeService.newRegistration$.subscribe(newRegistration => {
        if (newRegistration.event_id === this.eventId) {
            this.loadEventData(this.eventId);
        }
    });

    this.feedbackSubscription = this.realtimeService.newFeedback$.subscribe(newFeedback => {
        if (newFeedback.event_id === this.eventId) {
            this.loadEventData(this.eventId);
        }
    });
  }

  ngOnDestroy() {
    if (this.registrationSubscription) {
        this.registrationSubscription.unsubscribe();
    }
    if (this.feedbackSubscription) {
        this.feedbackSubscription.unsubscribe();
    }
  }

  async loadEventData(id: number) {
    this.isLoading = true;

    this.event = await this.dbService.getEventById(id);
    this.registrations = await this.dbService.getEventRegistrations(id);
    this.attendanceStats = await this.dbService.getAttendanceStats(id);
    this.feedbackList = await this.dbService.getEventFeedback(id);

    if (this.feedbackList && this.feedbackList.length > 0) {
        const totalRating = this.feedbackList.reduce((sum, item) => sum + item.rating, 0);
        this.averageRating = parseFloat((totalRating / this.feedbackList.length).toFixed(1));
    } else {
        this.averageRating = null;
    }

    if (this.attendanceStats && this.attendanceStats.totalRegistered > 0) {
        this.attendancePercentage = Math.round(
            (this.attendanceStats.totalAttended / this.attendanceStats.totalRegistered) * 100
        );
    } else {
        this.attendancePercentage = 0;
    }
    this.isLoading = false;
  }

  async onToggleAttendance(registrationId: number, currentStatus: boolean) {
    if (!this.event) return;

    const success = await this.dbService.toggleAttendance(registrationId, currentStatus);

    if (success) {
        this.loadEventData(this.eventId);
    } else {
      alert('Failed to update attendance status.');
    }
  }
}
