import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth'; // 🟢 FIX 1: تصحيح مسار الخدمة
import { CommonModule, DatePipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr'; // 🟢 حقن ToastrService

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css']
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  signupForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['participant', Validators.required]
  });

  async onSubmit() {
    if (this.signupForm.invalid) return;
    const { name, email, password, role } = this.signupForm.value;
    const response = await this.authService.signUp(name!, email!, password!, role! as 'organizer' | 'participant');

    if (response.success) {
      this.router.navigate(['/login']);
    }
  }
}
