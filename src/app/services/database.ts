import { Injectable } from '@angular/core';
import { supabase } from '../supabase.client';
import { Event } from '../models/event.model';
import { PostgrestResponse } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {

  async getAllEvents(filterStatus: 'all' | 'upcoming' | 'past' = 'upcoming'): Promise<Event[] | null> {
    let query = supabase
        .from('events')
        .select(`*, users ( name )`)
        .order('event_date', { ascending: true });

    const now = new Date().toISOString();
    if (filterStatus === 'upcoming') {
        query = query.gte('event_date', now);
    } else if (filterStatus === 'past') {
        query = query.lt('event_date', now);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching all events:', error);
      return null;
    }
    return data as unknown as Event[];
  }

  async getEventById(id: number): Promise<Event | null> {
    const { data, error } = await supabase.from('events').select(`*, users ( name )`).eq('id', id).single();
    if (error) return null;
    return data as unknown as Event;
  }

  async getOrganizerEvents(organizerId: string): Promise<Event[] | null> {
    const { data, error } = await supabase
        .from('events')
        .select(`*`)
        .eq('organizer_id', organizerId);
    if (error) {
      console.error('Error fetching organizer events:', error);
      return null;
    }
    return data as unknown as Event[];
  }

  async createEvent(eventData: any, organizerId: string): Promise<boolean> {
    const eventToInsert = { ...eventData, organizer_id: organizerId };
    const { error } = await supabase.from('events').insert([eventToInsert]);
    if (error) {
      console.error('Error creating event:', error);
    }
    return !error;
  }

  async deleteEvent(eventId: number): Promise<boolean> {
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', eventId);
    if (error) {
      console.error('Error deleting event:', error);
    }
    return !error;
  }

  async registerForEvent(userId: string, eventId: number): Promise<boolean> {

    const { error } = await supabase.from('registrations').insert([{ user_id: userId, event_id: eventId }]).select();
    const { data: eventData } = await supabase.from('events').select('organizer_id, title').eq('id', eventId).single();
    const { data: participantData } = await supabase.from('users').select('name').eq('id', userId).single();

    if (!error && eventData && participantData) {
        const organizerId = eventData.organizer_id;
        const participantName = participantData.name;
        const notificationMessage = `${participantName} registered for your event: ${eventData.title}.`;

        await supabase.from('notifications').insert([
            { user_id: organizerId, event_id: eventId, message: notificationMessage }
        ]);
    }
    if (error && error.code === '23505') { return false; }
    return !error;
  }
  async getEventRegistrations(eventId: number): Promise<any[] | null> {
    const { data, error } = await supabase
      .from('registrations')
      .select(`*, users ( name )`)
      .eq('event_id', eventId)
      .order('registration_date', { ascending: true });
    if (error) {
      console.error('Error fetching registrations:', error);
      return null;
    }
    return data;
  }

  async toggleAttendance(registrationId: number, currentStatus: boolean): Promise<boolean> {
    const { error } = await supabase
      .from('registrations')
      .update({ attended: !currentStatus })
      .eq('id', registrationId);
    if (error) {
      console.error('Error toggling attendance:', error);
    }
    return !error;
  }

  async getAttendanceStats(eventId: number): Promise<{ totalRegistered: number, totalAttended: number } | null> {
    const { count: totalRegistered, error: err1 } = await supabase
        .from('registrations')
        .select('*', { count: 'exact' })
        .eq('event_id', eventId);
    const { count: totalAttended, error: err2 } = await supabase
        .from('registrations')
        .select('*', { count: 'exact' })
        .eq('event_id', eventId)
        .eq('attended', true);
    if (err1 || err2) { return null; }
    return {
        totalRegistered: totalRegistered || 0,
        totalAttended: totalAttended || 0
    };
  }

  async getUnreadNotificationsCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    if (error) { return 0; }
    return count || 0;
  }

  async getNotifications(userId: string): Promise<any[] | null> {
      const { data, error } = await supabase
          .from('notifications')
          .select(`*, events ( title )`)
          .eq('user_id', userId)
          .order('created_at', { ascending: false });
      if (error) { return null; }
      return data;
  }

  async markNotificationsAsRead(userId: string): Promise<boolean> {
      const { error } = await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('user_id', userId)
          .eq('is_read', false);
      return !error;
  }

  async deleteNotification(notificationId: number): Promise<boolean> {
      const { error } = await supabase
          .from('notifications')
          .delete()
          .eq('id', notificationId);
      if (error) { console.error('Error deleting single notification:', error); }
      return !error;
  }

  async deleteReadNotifications(userId: string): Promise<boolean> {
      const { error } = await supabase
          .from('notifications')
          .delete()
          .eq('user_id', userId)
          .eq('is_read', true);
      return !error;
  }

  async getFeedbackEligibility(userId: string, eventId: number): Promise<'eligible' | 'not_attended' | 'already_submitted' | 'not_ended'> {
    const event = await this.getEventById(eventId);
    if (!event) return 'not_ended';
    const eventDate = new Date(event.event_date);
    if (eventDate.getTime() > Date.now()) {
        return 'not_ended';
    }

    const { data: registrationData, error: regError } = await supabase
        .from('registrations')
        .select(`attended`)
        .eq('user_id', userId)
        .eq('event_id', eventId)
        .single();
    if (regError || !registrationData || !registrationData.attended) {
        return 'not_attended';
    }

    const { count } = await supabase
        .from('feedback')
        .select('*', { count: 'exact' })
        .eq('user_id', userId)
        .eq('event_id', eventId);
    if (count && count > 0) {
        return 'already_submitted';
    }
    return 'eligible';
  }

  async addFeedback(userId: string, eventId: number, rating: number, comment: string): Promise<boolean> {
    const { error } = await supabase
        .from('feedback')
        .insert([{ user_id: userId, event_id: eventId, rating, comment }]);
    if (error) { console.error('Error adding feedback:', error); }
    return !error;
  }

  async getEventFeedback(eventId: number): Promise<any[] | null> {
      const { data, error } = await supabase
          .from('feedback')
          .select(`*, users ( name )`)
          .eq('event_id', eventId)
          .order('created_at', { ascending: false });
      if (error) { return null; }
      return data;
  }
}
