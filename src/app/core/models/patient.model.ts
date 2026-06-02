export interface Patient {
  id: string;
  cedula: string;
  numero_historia: string;
  nombres: string;
  apellidos: string;
  fecha_nacimiento: string;
  sexo: 'M' | 'F';
}

export interface PatientClinicalRecordSummary {
  id: string;
  fecha_ingreso: string;
  fecha_egreso: string | null;
  dias_hospitalizacion: number | null;
  edad_ingreso: number;
  estatus_mortalidad: boolean;
}

export interface PatientWithRecords extends Patient {
  clinical_records: PatientClinicalRecordSummary[];
}

export interface CreatePatientDto {
  cedula: string;
  numero_historia: string;
  nombres: string;
  apellidos: string;
  fecha_nacimiento: string;
  sexo: 'M' | 'F';
}

export interface UpdatePatientDto {
  cedula?: string;
  numero_historia?: string;
  nombres?: string;
  apellidos?: string;
  fecha_nacimiento?: string;
  sexo?: 'M' | 'F';
}
