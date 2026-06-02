import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  input,
  output,
  OnInit,
  DestroyRef,
  ElementRef,
  HostListener,
  effect,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, of } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  catchError,
  tap,
} from 'rxjs/operators';
import { FormsModule } from '@angular/forms';

import { DiagnosticService } from '../../../core/services/diagnostic.service';
import { IcdSearchResult } from '../../../core/models/diagnosis.model';

@Component({
  selector: 'app-icd-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  templateUrl: "./icd-search.html"
})
export class IcdSearchComponent implements OnInit {
  private readonly diagnosticService = inject(DiagnosticService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly el = inject(ElementRef);

  // Inputs
  readonly orden = input.required<number>();
  readonly initialValue = input<IcdSearchResult | null>(null);

  // Outputs
  readonly selected = output<IcdSearchResult>();
  readonly removed = output<void>();

  // State
  readonly query = signal('');
  readonly displayValue = signal('');
  readonly results = signal<IcdSearchResult[]>([]);
  readonly loading = signal(false);
  readonly showDropdown = signal(false);
  readonly selectedIndex = signal(-1);
  readonly hasSelected = signal(false);

  private readonly searchSubject = new Subject<string>();

  constructor() {
    effect(() => {
      const initVal = this.initialValue();
      if (initVal && !this.hasSelected()) {
        this.setSelection(initVal);
      }
    });
  }

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap((term) => {
        if (term.length < 2) {
          this.results.set([]);
          this.loading.set(false);
        } else {
          this.loading.set(true);
        }
      }),
      switchMap((term) => {
        if (term.length < 2) return of([]);
        return this.diagnosticService.searchWithFallback(term).pipe(
          catchError(() => of([]))
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((data) => {
      this.results.set(data);
      this.loading.set(false);
      this.selectedIndex.set(-1);
    });
  }

  placeholderText(): string {
    const isPrincipal = this.orden() === 1;
    return isPrincipal
      ? 'Buscar diagnóstico principal...'
      : `Buscar diagnóstico secundario ${this.orden() - 1}...`;
  }

  onInputChange(value: string): void {
    this.query.set(value);
    this.displayValue.set(value);
    this.showDropdown.set(value.length >= 2);
    this.searchSubject.next(value);
  }

  onFocus(): void {
    if (!this.hasSelected() && this.query().length >= 2) {
      this.showDropdown.set(true);
    }
  }

  selectResult(result: IcdSearchResult): void {
    this.setSelection(result);
    this.selected.emit(result);
  }

  private setSelection(result: IcdSearchResult): void {
    this.hasSelected.set(true);
    this.displayValue.set(`${result.icd_code} — ${result.icd_title}`);
    this.showDropdown.set(false);
  }

  clearSelection(): void {
    this.hasSelected.set(false);
    this.displayValue.set('');
    this.query.set('');
    this.results.set([]);
    this.showDropdown.set(false);
    this.removed.emit();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target)) {
      this.showDropdown.set(false);
    }
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.showDropdown()) return;

    const resultsLength = this.results().length;
    if (resultsLength === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.selectedIndex.update(i => (i < resultsLength - 1 ? i + 1 : 0));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.selectedIndex.update(i => (i > 0 ? i - 1 : resultsLength - 1));
        break;
      case 'Enter':
        event.preventDefault();
        const currentIdx = this.selectedIndex();
        if (currentIdx >= 0 && currentIdx < resultsLength) {
          this.selectResult(this.results()[currentIdx]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        this.showDropdown.set(false);
        break;
    }
  }
}
