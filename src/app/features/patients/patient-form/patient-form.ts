import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  input,
  output,
  effect,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';

import { PatientService } from '../../../core/services/patient.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Patient, CreatePatientDto, UpdatePatientDto } from '../../../core/models/patient.model';
import { cedulaValidator, pastDateValidator } from '../../../core/validators/custom.validators';

@Component({
  selector: 'app-patient-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: "./patient-form.html",
  styleUrl: "./patient-form.css"
})
export class PatientFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly patientService = inject(PatientService);
  private readonly notificationService = inject(NotificationService);

  // Inputs
  readonly open = input<boolean>(false);
  readonly patientToEdit = input<Patient | null>(null);

  // Outputs
  readonly closed = output<void>();
  readonly saved = output<void>();

  // State
  readonly submitting = signal(false);

  // Form
  readonly form = this.fb.nonNullable.group({
    cedula: ['', [Validators.required, cedulaValidator()]],
    numero_historia: ['', [Validators.required, Validators.maxLength(20)]],
    nombres: ['', [Validators.required, Validators.maxLength(100)]],
    apellidos: ['', [Validators.required, Validators.maxLength(100)]],
    fecha_nacimiento: ['', [Validators.required, pastDateValidator()]],
    sexo: ['', [Validators.required]],
  });

  readonly isEditMode = computed(() => !!this.patientToEdit());

  constructor() {
    // React to changes in patientToEdit to populate the form
    effect(() => {
      const patient = this.patientToEdit();
      if (patient) {
        this.form.patchValue({
          cedula: patient.cedula,
          numero_historia: patient.numero_historia,
          nombres: patient.nombres,
          apellidos: patient.apellidos,
          fecha_nacimiento: patient.fecha_nacimiento,
          sexo: patient.sexo,
        });
        // In edit mode, usually we disable cedula or numero_historia if we don't want them changed, 
        // but the API allows PATCHing them (though it might conflict). 
        // Let's keep them enabled but they can be handled by API 409 error.
      } else {
        this.form.reset({
          cedula: '',
          numero_historia: '',
          nombres: '',
          apellidos: '',
          fecha_nacimiento: '',
          sexo: '',
        });
      }
    });

    effect(() => {
      if (!this.open()) {
        this.form.reset();
        this.submitting.set(false);
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  close(): void {
    this.closed.emit();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const dto = this.form.getRawValue() as CreatePatientDto | UpdatePatientDto;

    // Typecast fix for TS
    const dtoValues = {
      cedula: dto.cedula,
      numero_historia: dto.numero_historia,
      nombres: dto.nombres,
      apellidos: dto.apellidos,
      fecha_nacimiento: dto.fecha_nacimiento,
      sexo: dto.sexo as 'M' | 'F'
    };

    const patient = this.patientToEdit();
    const request$ = patient
      ? this.patientService.update(patient.id, dtoValues)
      : this.patientService.create(dtoValues as CreatePatientDto);

    request$.pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: () => {
        this.notificationService.success(
          patient ? 'Paciente actualizado exitosamente.' : 'Paciente registrado exitosamente.'
        );
        this.saved.emit();
        this.close();
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 409) {
          this.notificationService.error('Error: Ya existe un paciente con esa cédula o número de historia.');
        } else if (err.error && err.error.message) {
          const msg = Array.isArray(err.error.message) ? err.error.message.join(', ') : err.error.message;
          this.notificationService.error(`Error de validación: ${msg}`);
        } else {
          this.notificationService.error('Error de conexión al guardar el paciente.');
        }
      },
    });
  }
}
