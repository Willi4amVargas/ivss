import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  DestroyRef,
  computed,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';

import { ClinicalRecordService } from '../../../core/services/clinical-record.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ClinicalRecordWithRelations } from '../../../core/models/clinical-record.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-record-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ConfirmDialogComponent, DatePipe],
  templateUrl: "record-list.html"
})
export class RecordListComponent implements OnInit {
  private readonly recordService = inject(ClinicalRecordService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  // State
  readonly records = signal<ClinicalRecordWithRelations[]>([]);
  readonly loading = signal(true);
  readonly filterActive = signal(false); // true = solo activos
  readonly skeletonRows = Array(6);

  // Computed filtered list
  readonly filteredRecords = computed(() => {
    const all = this.records();
    if (this.filterActive()) {
      return all.filter(r => r.fecha_egreso === null);
    }
    return all;
  });

  // Delete state
  readonly deleteDialogOpen = signal(false);
  readonly recordToDelete = signal<string | null>(null);

  ngOnInit(): void {
    this.loadRecords();
  }

  loadRecords(): void {
    this.loading.set(true);
    this.recordService.getAll()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => {
          this.records.set(data);
        },
        error: () => {
          this.notificationService.error('Error al cargar historias clínicas.');
        }
      });
  }

  getPrincipalDx(record: ClinicalRecordWithRelations): string {
    if (!record.diagnoses || record.diagnoses.length === 0) return 'Sin diagnóstico';
    const dx = record.diagnoses.find(d => d.orden === 1) || record.diagnoses[0];
    return `${dx.icd_code} - ${dx.icd_title}`;
  }

  promptDelete(record: ClinicalRecordWithRelations): void {
    this.recordToDelete.set(record.id);
    this.deleteDialogOpen.set(true);
  }

  onDeleteConfirmed(): void {
    const id = this.recordToDelete();
    if (!id) return;

    this.deleteDialogOpen.set(false);
    this.loading.set(true);

    this.recordService.delete(id)
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success('Historia clínica eliminada.');
          this.loadRecords();
        },
        error: () => {
          this.notificationService.error('Error al eliminar la historia clínica.');
        }
      });
  }
}
