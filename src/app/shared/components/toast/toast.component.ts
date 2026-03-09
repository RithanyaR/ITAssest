import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999">
      <div *ngFor="let toast of toastService.toasts$ | async" class="toast show align-items-center text-white border-0 mb-2 fade-in-right" 
           [ngClass]="{
             'bg-success': toast.type === 'success',
             'bg-danger': toast.type === 'error',
             'bg-info': toast.type === 'info',
             'bg-warning text-dark': toast.type === 'warning'
           }"
           role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body d-flex align-items-center">
            <i class="bi me-2" [ngClass]="{
              'bi-check-circle-fill': toast.type === 'success',
              'bi-exclamation-triangle-fill': toast.type === 'error' || toast.type === 'warning',
              'bi-info-circle-fill': toast.type === 'info'
            }"></i>
            {{ toast.message }}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" 
                  [class.btn-close-dark]="toast.type === 'warning'"
                  (click)="remove(toast.id)" aria-label="Close"></button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .fade-in-right {
      animation: fadeInRight 0.3s ease-out;
    }
    @keyframes fadeInRight {
      from { opacity: 0; transform: translateX(20px); }
      to { opacity: 1; transform: translateX(0); }
    }
  `]
})
export class ToastComponent implements OnInit {
  constructor(public toastService: ToastService) { }

  ngOnInit(): void { }

  remove(id: number) {
    this.toastService.remove(id);
  }
}
