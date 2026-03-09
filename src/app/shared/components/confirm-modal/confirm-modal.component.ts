import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-confirm-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './confirm-modal.component.html'
})
export class ConfirmModalComponent {
    @Input() title: string = 'Confirm Action';
    @Input() message: string = 'Are you sure you want to proceed?';
    @Input() btnClass: string = 'btn-danger';
    @Input() btnText: string = 'Confirm';

    @Output() confirm = new EventEmitter<void>();

    isOpen = false;

    show() {
        this.isOpen = true;
    }

    hide() {
        this.isOpen = false;
    }

    onConfirm() {
        this.confirm.emit();
        this.hide();
    }
}
