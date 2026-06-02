import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validates Venezuelan cédula format: XXXXXXXX (only numbers)
 * 6-10 digits.
 */
export function cedulaValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // let required validator handle empty
    }
    const pattern = /^\d{6,10}$/;
    return pattern.test(control.value) ? null : { cedulaFormat: true };
  };
}

/**
 * Cross-field validator: fecha_egreso must be >= fecha_ingreso.
 * Attach to the FormGroup.
 */
export function dateRangeValidator(
  ingresoField: string,
  egresoField: string,
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const ingreso = group.get(ingresoField)?.value;
    const egreso = group.get(egresoField)?.value;
    if (!ingreso || !egreso) {
      return null;
    }
    const ingresoDate = new Date(ingreso);
    const egresoDate = new Date(egreso);
    return egresoDate >= ingresoDate ? null : { dateRange: true };
  };
}

/**
 * Cross-field validator: if estatus_mortalidad is true, fecha_egreso is required.
 * Attach to the FormGroup.
 */
export function mortalityRequiresEgresoValidator(
  mortalidadField: string,
  egresoField: string,
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const mortalidad = group.get(mortalidadField)?.value;
    const egreso = group.get(egresoField)?.value;
    if (mortalidad === true && !egreso) {
      return { mortalityRequiresEgreso: true };
    }
    return null;
  };
}

/**
 * Validates that fecha_nacimiento is not in the future.
 */
export function pastDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }
    const date = new Date(control.value);
    const now = new Date();
    return date <= now ? null : { futureDate: true };
  };
}
