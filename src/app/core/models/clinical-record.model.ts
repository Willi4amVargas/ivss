import { Diagnosis, DiagnosisInput } from './diagnosis.model';

export interface ClinicalRecordPatient {
  id: string;
  cedula: string;
  nombres: string;
  apellidos: string;
}

export interface ClinicalRecord {
  id: string;
  patient_id: string;
  fecha_ingreso: string;
  fecha_egreso: string | null;
  dias_hospitalizacion: number | null;
  edad_ingreso: number;
  estatus_mortalidad: boolean;
}

export interface ClinicalRecordWithRelations extends ClinicalRecord {
  patient: ClinicalRecordPatient;
  diagnoses: Diagnosis[];
}

export interface ClinicalRecordByPatient extends ClinicalRecord {
  diagnoses: Diagnosis[];
}

export interface CreateClinicalRecordDto {
  patient_id: string;
  fecha_ingreso: string;
  fecha_egreso?: string;
  estatus_mortalidad?: boolean;
  diagnoses: DiagnosisInput[];
}

export interface UpdateClinicalRecordDto {
  fecha_egreso?: string;
  estatus_mortalidad?: boolean;
}
