import { Injectable } from '@angular/core';
import { supabase } from '../supabase.client';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RealtimeService {

  private newRegistrationSubject = new Subject<any>();
  newRegistration$ = this.newRegistrationSubject.asObservable();

  private newFeedbackSubject = new Subject<any>();
  newFeedback$ = this.newFeedbackSubject.asObservable();

  private activeChannels: any[] = [];

  constructor() {
    this.subscribeToRegistrations();
    this.subscribeToFeedback();
  }

  private subscribeToRegistrations() {
    const channel = supabase.channel('registrations_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'registrations'
        },
        (payload) => {
          this.newRegistrationSubject.next(payload.new);
        }
      )
      .subscribe();
    this.activeChannels.push(channel);
  }

  private subscribeToFeedback() {
    const channel = supabase.channel('feedback_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'feedback'
        },
        (payload) => {
          this.newFeedbackSubject.next(payload.new);
        }
      )
      .subscribe();
    this.activeChannels.push(channel);
  }

  unsubscribe() {
    this.activeChannels.forEach(channel => {
        supabase.removeChannel(channel);
    });
    this.activeChannels = [];
  }
}
