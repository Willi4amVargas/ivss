import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  DestroyRef,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';

import { ClinicalRecordService } from '../../../core/services/clinical-record.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ClinicalRecordWithRelations } from '../../../core/models/clinical-record.model';

@Component({
  selector: 'app-record-discharge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: "./record-discharge.html",
})
export class RecordDischargeComponent implements OnInit {
  // Provided by the router setup withComponentInputBinding()
  readonly id = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly recordService = inject(ClinicalRecordService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // State
  readonly record = signal<ClinicalRecordWithRelations | null>(null);
  readonly loadingRecord = signal(true);
  readonly submitting = signal(false);
  readonly dateError = signal(false);

  readonly form = this.fb.nonNullable.group({
    fecha_egreso: [this.getCurrentDateTimeLocal(), [Validators.required]],
    estatus_mortalidad: [false]
  });

  ngOnInit(): void {
    this.loadRecord();
  }

  getCurrentDateTimeLocal(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }

  loadRecord(): void {
    this.loadingRecord.set(true);
    this.recordService.getById(this.id())
      .pipe(
        finalize(() => this.loadingRecord.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => {
          if (data.fecha_egreso) {
            this.notificationService.warning('Este paciente ya fue egresado.');
            this.goBack();
          } else {
            this.record.set(data);
          }
        },
        error: () => {
          this.notificationService.error('Error al cargar la información del registro clínico.');
          this.goBack();
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/clinical-records']);
  }

  validateDates(): boolean {
    const rec = this.record();
    if (!rec) return false;

    const ingreso = new Date(rec.fecha_ingreso);
    const egresoValue = this.form.get('fecha_egreso')?.value;
    if (!egresoValue) return false;

    const egreso = new Date(egresoValue);
    const isValid = egreso >= ingreso;
    this.dateError.set(!isValid);
    return isValid;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.validateDates()) {
      return;
    }

    this.submitting.set(true);
    const formValues = this.form.getRawValue();

    const dto = {
      fecha_egreso: new Date(formValues.fecha_egreso).toISOString(),
      estatus_mortalidad: formValues.estatus_mortalidad
    };

    this.recordService.update(this.id(), dto)
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success('Egreso hospitalario registrado exitosamente.');
          this.goBack();
        },
        error: (err: HttpErrorResponse) => {
          if (err.error && err.error.message) {
            const msg = Array.isArray(err.error.message) ? err.error.message.join(', ') : err.error.message;
            this.notificationService.error(`Error de validación: ${msg}`);
          } else {
            this.notificationService.error('Error al registrar el egreso.');
          }
        }
      });
  }
}
