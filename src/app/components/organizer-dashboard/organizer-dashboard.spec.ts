// src/app/components/organizer-dashboard/organizer-dashboard.component.ts

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { DatabaseService } from '../../services/database';
import { Event } from '../../models/event.model';
import { Router } from '@angular/router';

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

  isCreating: boolean = false;
  myEvents: Event[] = [];
  currentUserId!: string;

  expandedEventId: number | null = null;
  registrationsMap: Map<number, any[]> = new Map();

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
    if (events) this.myEvents = events;
  }

  async onCreateEvent() {
    if (this.eventForm.invalid) return;

    const success = await this.dbService.createEvent(this.eventForm.value, this.currentUserId);

    if (success) {
      alert('Event published successfully!');
      this.eventForm.reset();
      this.isCreating = false;
      this.loadMyEvents();
    } else {
      alert('Failed to publish event. Please try again.');
    }
  }

  // دالة عرض وإخفاء التسجيلات
  async viewRegistrations(eventId: number) {
    if (this.expandedEventId === eventId) {
      this.expandedEventId = null;
      return;
    }

    if (this.registrationsMap.has(eventId)) {
      this.expandedEventId = eventId;
      return;
    }

    const registrations = await this.dbService.getEventRegistrations(eventId);

    if (registrations) {
      this.registrationsMap.set(eventId, registrations);
      this.expandedEventId = eventId;
    } else {
      alert('Failed to load registrations.');
    }
  }

  // 🟢 دالة جديدة: لتبديل حالة الحضور في قاعدة البيانات وتحديث الـ Map
  async onToggleAttendance(registrationId: number, eventId: number, currentStatus: boolean) {
    const success = await this.dbService.toggleAttendance(registrationId, currentStatus);

    if (success) {
      // تحديث الخريطة محلياً ليعكس التغيير في الواجهة
      const currentRegs = this.registrationsMap.get(eventId);
      if (currentRegs) {
        const updatedRegs = currentRegs.map(reg => {
          if (reg.id === registrationId) {
            // تبديل الحالة محلياً
            return { ...reg, attended: !currentStatus };
          }
          return reg;
        });
        this.registrationsMap.set(eventId, updatedRegs);
      }
      // يمكن استخدام رسالة 'Toast' هنا بدلاً من 'alert'
    } else {
      alert('Failed to update attendance status.');
    }
  }

  async onLogout() {
    await this.authService.signOut();
    this.router.navigate(['/login']);
  }
}
