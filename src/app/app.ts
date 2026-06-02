import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LayoutComponent } from './shared/components/layout/layout';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LayoutComponent],
  template: `<app-layout />`,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class App {}
