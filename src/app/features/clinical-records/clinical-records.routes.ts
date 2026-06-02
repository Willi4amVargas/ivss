import { Routes } from '@angular/router';
import { RecordDischargeComponent } from './record-discharge/record-discharge';
import { RecordFormComponent } from './record-form/record-form';
import { RecordListComponent } from './record-list/record-list';

export const CLINICAL_RECORDS_ROUTES: Routes = [
  {
    path: '',
    component: RecordListComponent
  },
  {
    path: 'new',
    component: RecordFormComponent
  },
  {
    path: ':id/discharge',
    component: RecordDischargeComponent
  },
];
