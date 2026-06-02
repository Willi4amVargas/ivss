import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  ClinicalRecordWithRelations,
  ClinicalRecordByPatient,
  CreateClinicalRecordDto,
  UpdateClinicalRecordDto,
} from '../models/clinical-record.model';

@Injectable({ providedIn: 'root' })
export class ClinicalRecordService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/clinical-records';

  getAll(): Observable<ClinicalRecordWithRelations[]> {
    return this.http
      .get<ClinicalRecordWithRelations[]>(this.baseUrl)
      .pipe(catchError(this.handleError));
  }

  getById(id: string): Observable<ClinicalRecordWithRelations> {
    return this.http
      .get<ClinicalRecordWithRelations>(`${this.baseUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  getByPatient(patientId: string): Observable<ClinicalRecordByPatient[]> {
    return this.http
      .get<ClinicalRecordByPatient[]>(`${this.baseUrl}/patient/${patientId}`)
      .pipe(catchError(this.handleError));
  }

  create(
    dto: CreateClinicalRecordDto,
  ): Observable<ClinicalRecordWithRelations> {
    return this.http
      .post<ClinicalRecordWithRelations>(this.baseUrl, dto)
      .pipe(catchError(this.handleError));
  }

  update(
    id: string,
    dto: UpdateClinicalRecordDto,
  ): Observable<ClinicalRecordWithRelations> {
    return this.http
      .patch<ClinicalRecordWithRelations>(`${this.baseUrl}/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  delete(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    return throwError(() => error);
  }
}
