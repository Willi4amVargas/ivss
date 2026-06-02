import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  Patient,
  PatientWithRecords,
  CreatePatientDto,
  UpdatePatientDto,
} from '../models/patient.model';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/patients';

  getAll(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.baseUrl).pipe(catchError(this.handleError));
  }

  getById(id: string): Observable<PatientWithRecords> {
    return this.http
      .get<PatientWithRecords>(`${this.baseUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  getByCedula(cedula: string): Observable<PatientWithRecords> {
    return this.http
      .get<PatientWithRecords>(`${this.baseUrl}/cedula/${encodeURIComponent(cedula)}`)
      .pipe(catchError(this.handleError));
  }

  searchByCedula(cedula: string): Observable<PatientWithRecords[]> {
    return this.http
      .get<PatientWithRecords[]>(`${this.baseUrl}/search/${encodeURIComponent(cedula)}`)
      .pipe(catchError(this.handleError));
  }

  create(dto: CreatePatientDto): Observable<Patient> {
    return this.http.post<Patient>(this.baseUrl, dto).pipe(catchError(this.handleError));
  }

  update(id: string, dto: UpdatePatientDto): Observable<Patient> {
    return this.http
      .patch<Patient>(`${this.baseUrl}/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    return throwError(() => error);
  }
}
