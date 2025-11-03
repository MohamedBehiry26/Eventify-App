import { ComponentFixture, TestBed } from '@angular/core/testing';

// 🟢 FIX 1: يجب استيراد المكون باسمه الكامل (LoginComponent)
import { LoginComponent } from './login'; 

describe('LoginComponent', () => {
  // 🟢 FIX 2: استخدام LoginComponent في تعريف المتغيرات
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // 🟢 FIX 3: استخدام LoginComponent في مصفوفة imports
      imports: [LoginComponent]
    })
    .compileComponents();

    // 🟢 FIX 4: إنشاء المكون باسمه الكامل
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});