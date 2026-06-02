export interface IcdSearchResult {
  icd_code: string;
  icd_title: string;
  uri: string;
}

export interface Diagnosis {
  id: string;
  icd_code: string;
  icd_title: string;
  orden: number;
  clinical_record_id: string;
}

export interface DiagnosisInput {
  icd_code: string;
  icd_title: string;
  orden: number;
}
