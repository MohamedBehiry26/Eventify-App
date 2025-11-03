import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class Profile implements OnInit {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  userId!: string;
  userRole: string = 'participant';

  profileForm = this.fb.group({
    name: ['', Validators.required],
    email: [{ value: '', disabled: true }],
  });

  async ngOnInit() {
    const currentUser = await this.authService.getCurrentUser();
    if (currentUser) {
      this.userId = currentUser.id;
      this.loadProfileData(this.userId);

      const roleData = await this.authService.getUserData(this.userId);
      if (roleData) {
        this.userRole = roleData.role;
      }
    }
  }

  async loadProfileData(userId: string) {
    const profile = await this.authService.getUserProfileData(userId);

    if (profile) {
      this.profileForm.patchValue({
        name: profile.name,
        email: profile.email
      });
    }
  }

  async onUpdateProfile() {
    if (this.profileForm.invalid || this.profileForm.pristine) return;

    const newName = this.profileForm.value.name;

    if (newName && this.userId) {
      const success = await this.authService.updateUserName(this.userId, newName);

      if (success) {
        this.profileForm.markAsPristine();
      }
    }
  }
}
