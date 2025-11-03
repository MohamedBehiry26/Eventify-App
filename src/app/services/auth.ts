import { Injectable, inject } from '@angular/core';
import { supabase } from '../supabase.client';
import { User } from '@supabase/supabase-js';
import { ToastrService } from 'ngx-toastr';
import { DatabaseService } from './database';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private toastr = inject(ToastrService);
  private dbService = inject(DatabaseService);

  async signIn(email: string, password: string) {
    const response = await supabase.auth.signInWithPassword({ email, password });
    if (response.error) {
      this.toastr.error(response.error.message, 'Login Failed');
    }
    return response;
  }

  async signOut(): Promise<{ error: Error | null }> {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      this.toastr.info('You have been logged out.', 'Goodbye');
    }
    return { error: error ? error as unknown as Error : null };
  }

  async signUp(name: string, email: string, password: string, role: 'organizer' | 'participant'): Promise<{ success: boolean, errorMsg: string | null }> {

    const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });

    if (authError || !authData.user) {
        this.toastr.error(authError?.message || 'Sign up failed.', 'Error');
        return { success: false, errorMsg: authError?.message || 'Sign up error.' };
    }

    const { error: insertError } = await supabase.from('users').insert([{ id: authData.user.id, name, email, role }]);

    if (insertError) {
        this.toastr.error('Failed to save user role. Please try again.', 'Error');
        return { success: false, errorMsg: 'Database error: Could not save user role.' };
    }
    this.toastr.success('Account created successfully! Please login.', 'Success');
    return { success: true, errorMsg: null };
  }

  async getCurrentUser(): Promise<User | null> {
    const { data } = await supabase.auth.getUser();
    return data.user;
  }

  async getUserRole(userId: string): Promise<'organizer' | 'participant' | null> {
    const { data, error } = await supabase.from('users').select('role').eq('id', userId).single();
    if (error || !data) return null;
    return data.role as 'organizer' | 'participant';
  }

  async getUserData(userId: string): Promise<{ role: string, notificationCount: number } | null> {
      const role = await this.getUserRole(userId);
      if (!role) return null;

      const notificationCount = await this.dbService.getUnreadNotificationsCount(userId);

      return { role, notificationCount };
  }

  async getUserProfileData(userId: string): Promise<{ name: string, email: string } | null> {
      const { data, error } = await supabase
          .from('users')
          .select('name, email')
          .eq('id', userId)
          .single();

      if (error) {
          this.toastr.error('Failed to load profile data.', 'Error');
          return null;
      }
      return data as { name: string, email: string };
  }

  async updateUserName(userId: string, newName: string): Promise<boolean> {
      const { error } = await supabase
          .from('users')
          .update({ name: newName })
          .eq('id', userId);

      if (error) {
          this.toastr.error('Failed to update name.', 'Database Error');
          return false;
      } else {
          this.toastr.success('Profile updated successfully!', 'Success');
          return true;
      }
  }
}
