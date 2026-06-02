import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';

import { ClinicalRecordService } from '../../../core/services/clinical-record.service';
import { PatientService } from '../../../core/services/patient.service';
import { NotificationService } from '../../../core/services/notification.service';
import { CreateClinicalRecordDto } from '../../../core/models/clinical-record.model';
import { PatientWithRecords } from '../../../core/models/patient.model';
import { IcdSearchResult } from '../../../core/models/diagnosis.model';
import { dateRangeValidator, mortalityRequiresEgresoValidator } from '../../../core/validators/custom.validators';
import { IcdSearchComponent } from '../icd-search/icd-search';

@Component({
  selector: 'app-record-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, IcdSearchComponent],
  templateUrl: "./record-form.html"
})
export class RecordFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly recordService = inject(ClinicalRecordService);
  private readonly patientService = inject(PatientService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // State
  readonly searchQuery = signal('');
  readonly searchingPatient = signal(false);
  readonly selectedPatient = signal<PatientWithRecords | null>(null);
  readonly submitting = signal(false);
  readonly showDxErrors = signal(false);

  // Diagnosis slots state: [{ orden: 1, result: null }, ...]
  readonly dxSlots = signal<{ orden: number; result: IcdSearchResult | null }[]>([
    { orden: 1, result: null }
  ]);

  readonly form = this.fb.group({
    fecha_ingreso: [this.getCurrentDateTimeLocal(), [Validators.required]],
    fecha_egreso: [''],
    estatus_mortalidad: [false]
  }, {
    validators: [
      dateRangeValidator('fecha_ingreso', 'fecha_egreso'),
      mortalityRequiresEgresoValidator('estatus_mortalidad', 'fecha_egreso')
    ]
  });

  getCurrentDateTimeLocal(): string {
    const now = new Date();
    // Format: YYYY-MM-DDThh:mm
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }

  updateSearchQuery(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  searchPatient(): void {
    const query = this.searchQuery().trim();
    if (!query) return;

    this.searchingPatient.set(true);
    this.patientService.getByCedula(query)
      .pipe(
        finalize(() => this.searchingPatient.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (patient) => {
          this.selectedPatient.set(patient);
          this.notificationService.success('Paciente encontrado.');
        },
        error: (err: HttpErrorResponse) => {
          this.selectedPatient.set(null);
          if (err.status === 404) {
            this.notificationService.warning('Paciente no encontrado. Por favor registrelo primero.');
          } else {
            this.notificationService.error('Error al buscar el paciente.');
          }
        }
      });
  }

  clearPatient(): void {
    this.selectedPatient.set(null);
    this.searchQuery.set('');
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Diagnosis array management
  addDxSlot(): void {
    const current = this.dxSlots();
    if (current.length < 4) {
      this.dxSlots.set([...current, { orden: current.length + 1, result: null }]);
    }
  }

  removeDxSlot(index: number): void {
    const current = [...this.dxSlots()];
    if (current.length > 1) {
      current.splice(index, 1);
      // Re-assign 'orden' sequentially
      const reordered = current.map((slot, i) => ({ ...slot, orden: i + 1 }));
      this.dxSlots.set(reordered);
    }
  }

  onDxSelected(index: number, result: IcdSearchResult): void {
    const current = [...this.dxSlots()];
    current[index].result = result;
    this.dxSlots.set(current);
  }

  onDxRemoved(index: number): void {
    const current = [...this.dxSlots()];
    current[index].result = null;
    this.dxSlots.set(current);
  }

  goBack(): void {
    this.router.navigate(['/clinical-records']);
  }

  onSubmit(): void {
    this.showDxErrors.set(true);

    // Check if all dx slots have a selected result
    const hasEmptyDx = this.dxSlots().some(slot => slot.result === null);

    if (this.form.invalid || hasEmptyDx || !this.selectedPatient()) {
      this.form.markAllAsTouched();
      this.notificationService.warning('Por favor corrija los errores en el formulario.');
      return;
    }

    this.submitting.set(true);

    const formValues = this.form.getRawValue();
    const patientId = this.selectedPatient()!.id;

    // Map dates to ISO 8601 (assuming backend wants UTC or valid ISO)
    const dto: CreateClinicalRecordDto = {
      patient_id: patientId,
      fecha_ingreso: new Date(formValues.fecha_ingreso!).toISOString(),
      diagnoses: this.dxSlots().map(slot => ({
        icd_code: slot.result!.icd_code,
        icd_title: slot.result!.icd_title,
        orden: slot.orden
      }))
    };

    if (formValues.fecha_egreso) {
      dto.fecha_egreso = new Date(formValues.fecha_egreso).toISOString();
    }

    if (formValues.estatus_mortalidad) {
      dto.estatus_mortalidad = true;
    }

    this.recordService.create(dto)
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success('Historia clínica registrada exitosamente.');
          this.router.navigate(['/clinical-records']);
        },
        error: (err: HttpErrorResponse) => {
          if (err.error && err.error.message) {
            const msg = Array.isArray(err.error.message) ? err.error.message.join(', ') : err.error.message;
            this.notificationService.error(`Error de validación: ${msg}`);
          } else {
            this.notificationService.error('Error al registrar la historia clínica.');
          }
        }
      });
  }
}
