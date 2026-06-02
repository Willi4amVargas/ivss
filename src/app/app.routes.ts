import { Routes } from '@angular/router';
import { STATISTICS_ROUTES } from './features/statistics/statistics.routes';
import { CLINICAL_RECORDS_ROUTES } from './features/clinical-records/clinical-records.routes';
import { PATIENTS_ROUTES } from './features/patients/patients.routes';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'patients',
    pathMatch: 'full',
  },
  {
    path: 'patients',
    children: PATIENTS_ROUTES
  },
  {
    path: 'clinical-records',
    children: CLINICAL_RECORDS_ROUTES
  },
  {
    path: 'statistics',
    children: STATISTICS_ROUTES
  },
  {
    path: '**',
    redirectTo: 'patients',
  },
];
