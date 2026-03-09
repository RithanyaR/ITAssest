import { Directive, Input, TemplateRef, ViewContainerRef, OnInit } from '@angular/core';
import { TokenService } from '../../core/services/token.service';

@Directive({
    selector: '[appHasRole]',
    standalone: true
})
export class HasRoleDirective implements OnInit {
    @Input() appHasRole: string[] = [];
    private isVisible = false;

    constructor(
        private viewContainer: ViewContainerRef,
        private templateRef: TemplateRef<any>,
        private tokenService: TokenService
    ) { }

    ngOnInit() {
        this.updateView();
    }

    private updateView() {
        const userRole = this.tokenService.getRole().toLowerCase();

        // If no roles defined, show it (or hide? logic depends. Usually if tag exists, we check. If array empty, maybe show?)
        // Let's assume if array is empty, it's public? No, usually 'appHasRole' implies restriction.
        // If input is empty array, strict mode: hide. 

        const hasRole = this.appHasRole.some(r => r.toLowerCase() === userRole);

        if (hasRole && !this.isVisible) {
            this.viewContainer.createEmbeddedView(this.templateRef);
            this.isVisible = true;
        } else if (!hasRole && this.isVisible) {
            this.viewContainer.clear();
            this.isVisible = false;
        }
    }
}
