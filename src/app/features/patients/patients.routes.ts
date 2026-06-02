import { Routes } from '@angular/router';
import { PatientListComponent } from './patient-list/patient-list';

export const PATIENTS_ROUTES: Routes = [
  {
    path: '',
    component: PatientListComponent
  },
];
