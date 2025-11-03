import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatabaseService } from '../../services/database';
import { AuthService } from '../../services/auth';
import { Event } from '../../models/event.model';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-event-details',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './event-details.html',
  styleUrls: ['./event-details.css']
})
export class EventDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private dbService = inject(DatabaseService);
  private authService = inject(AuthService);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);

  event: Event | null = null;
  eventId!: number;
  isLoggedIn: boolean = false;
  currentUserId: string | null = null;
  registrationStatus: 'none' | 'success' | 'failed' | 'already' = 'none';
  feedbackEligibility: 'eligible' | 'not_attended' | 'already_submitted' | 'not_ended' | 'checking' = 'checking';

  feedbackForm = this.fb.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['', Validators.maxLength(500)]
  });

  async ngOnInit() {
    const user = await this.authService.getCurrentUser();
    this.isLoggedIn = !!user;
    this.currentUserId = user ? user.id : null;
    
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.eventId = +id;
        this.loadEventDetails(this.eventId);
        if (this.isLoggedIn && this.currentUserId) {
            this.checkEligibility(this.currentUserId, this.eventId);
        } else {
            this.feedbackEligibility = 'checking';
        }
      }
    });
  }

  async checkEligibility(userId: string, eventId: number) {
      this.feedbackEligibility = await this.dbService.getFeedbackEligibility(userId, eventId);
  }

  async loadEventDetails(id: number) {
    this.event = await this.dbService.getEventById(id);
    if (!this.event) {
      this.toastr.error('Event not found or an error occurred.', 'Error');
    }
  }

  async register() {
    if (!this.currentUserId || !this.event) {
      this.toastr.warning('Please log in to register for the event.', 'Login Required');
      return;
    }

    const success = await this.dbService.registerForEvent(this.currentUserId, this.event.id);

    if (success) {
      this.registrationStatus = 'success';
      this.toastr.success('Registration successful!', 'Success');
    } else {
      this.registrationStatus = 'already';
      this.toastr.info('You are already registered for this event.', 'Already Registered');
    }
  }

  async submitFeedback() {
    if (this.feedbackForm.invalid) {
        this.toastr.error('Please ensure the rating is between 1 and 5.', 'Validation Error');
        return;
    }
    if (!this.currentUserId || !this.event) return;

    const { rating, comment } = this.feedbackForm.value;

    const success = await this.dbService.addFeedback(
        this.currentUserId,
        this.event.id,
        rating!,
        comment || ''
    );

    if (success) {
        this.toastr.success('Thank you for your feedback!', 'Submitted');
        this.feedbackEligibility = 'already_submitted';
    } else {
        this.toastr.error('Failed to submit feedback.', 'Error');
    }
  }
}
