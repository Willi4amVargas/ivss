import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';

import { PatientService } from '../../../core/services/patient.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Patient } from '../../../core/models/patient.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { PatientFormComponent } from '../patient-form/patient-form';

@Component({
  selector: 'app-patient-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, ConfirmDialogComponent, PatientFormComponent],
  templateUrl: './patient-list.html',
})
export class PatientListComponent implements OnInit {
  private readonly patientService = inject(PatientService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  // State
  readonly patients = signal<Patient[]>([]);
  readonly loading = signal(true);
  readonly skeletonRows = Array(6);

  // Search state
  readonly searchQuery = signal('');
  readonly isSearching = signal(false);

  // Form state
  readonly formOpen = signal(false);
  readonly patientToEdit = signal<Patient | null>(null);

  // Delete state
  readonly deleteDialogOpen = signal(false);
  readonly patientToDelete = signal<Patient | null>(null);

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading.set(true);
    this.patientService
      .getAll()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => {
          this.patients.set(data);
        },
        error: () => {
          this.notificationService.error('Error al cargar la lista de pacientes.');
        },
      });
  }

  onSearch(): void {
    const query = this.searchQuery().trim();
    if (!query) {
      this.clearSearch();
      return;
    }

    this.loading.set(true);
    this.isSearching.set(true);

    this.patientService
      .searchByCedula(query)
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (patient) => {
          this.patients.set(patient);
        },
        error: (err: HttpErrorResponse) => {
          this.patients.set([]);
          if (err.status === 404) {
            this.notificationService.warning('No se encontró ningún paciente.');
          } else {
            this.notificationService.error('Error al buscar paciente.');
          }
        },
      });
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.isSearching.set(false);
    this.loadPatients();
  }

  openCreateForm(): void {
    this.patientToEdit.set(null);
    this.formOpen.set(true);
  }

  openEditForm(patient: Patient): void {
    this.patientToEdit.set(patient);
    this.formOpen.set(true);
  }

  onFormClosed(): void {
    this.formOpen.set(false);
    setTimeout(() => this.patientToEdit.set(null), 300); // clear after animation
  }

  onFormSaved(): void {
    if (this.isSearching()) {
      this.clearSearch(); // Reloads all patients
    } else {
      this.loadPatients();
    }
  }

  promptDelete(patient: Patient): void {
    this.patientToDelete.set(patient);
    this.deleteDialogOpen.set(true);
  }

  onDeleteConfirmed(): void {
    const patient = this.patientToDelete();
    if (!patient) return;

    this.deleteDialogOpen.set(false);
    this.loading.set(true);

    this.patientService
      .delete(patient.id)
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.notificationService.success('Paciente eliminado exitosamente.');
          this.loadPatients();
        },
        error: (err: HttpErrorResponse) => {
          if (
            err.status === 409 ||
            err.status === 400 ||
            (err.error && err.error.message && err.error.message.includes('restrict'))
          ) {
            this.notificationService.error(
              'No se puede eliminar: el paciente tiene historias clínicas asociadas.',
            );
          } else {
            this.notificationService.error('Error al eliminar el paciente.');
          }
        },
      });
  }
}
