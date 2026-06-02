import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  StatisticsSummary,
  MorbidityByAge,
  DiagnosisMortality,
  AvgHospitalization,
  StatisticsDateFilter,
  DiagnosisMortalityParams,
  AvgHospitalizationParams,
} from '../models/statistics.model';

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/statistics';

  getSummary(filter?: StatisticsDateFilter): Observable<StatisticsSummary> {
    return this.http
      .get<StatisticsSummary>(`${this.baseUrl}/summary`, {
        params: this.buildDateParams(filter),
      })
      .pipe(catchError(this.handleError));
  }

  getMorbidityByAge(
    filter?: StatisticsDateFilter,
  ): Observable<MorbidityByAge[]> {
    return this.http
      .get<MorbidityByAge[]>(`${this.baseUrl}/morbility-by-age`, {
        params: this.buildDateParams(filter),
      })
      .pipe(catchError(this.handleError));
  }

  getDiagnosisMortality(
    params?: DiagnosisMortalityParams,
  ): Observable<DiagnosisMortality[]> {
    let httpParams = this.buildDateParams(params);
    if (params?.solodiagnosticoPrincipal !== undefined) {
      httpParams = httpParams.set(
        'solodiagnosticoPrincipal',
        String(params.solodiagnosticoPrincipal),
      );
    }
    if (params?.limite !== undefined) {
      httpParams = httpParams.set('limite', String(params.limite));
    }
    return this.http
      .get<DiagnosisMortality[]>(`${this.baseUrl}/diagnosis-mortality`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  getAvgHospitalization(
    params?: AvgHospitalizationParams,
  ): Observable<AvgHospitalization[]> {
    let httpParams = this.buildDateParams(params);
    if (params?.limite !== undefined) {
      httpParams = httpParams.set('limite', String(params.limite));
    }
    return this.http
      .get<AvgHospitalization[]>(`${this.baseUrl}/avg-hospitalization`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  exportExcel(filter?: StatisticsDateFilter): void {
    let url = `${this.baseUrl}/export`;
    const params: string[] = [];
    if (filter?.fechaInicio) {
      params.push(`fechaInicio=${filter.fechaInicio}`);
    }
    if (filter?.fechaFin) {
      params.push(`fechaFin=${filter.fechaFin}`);
    }
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }

    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Export failed: ${response.statusText}`);
        }
        return response.blob();
      })
      .then((blob) => {
        const disposition =
          `IVSS_MedicinaInterna_Estadisticas_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.xlsx`;
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = disposition;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
      })
      .catch((error) => {
        console.error('Excel export error:', error);
      });
  }

  private buildDateParams(filter?: StatisticsDateFilter): HttpParams {
    let params = new HttpParams();
    if (filter?.fechaInicio) {
      params = params.set('fechaInicio', filter.fechaInicio);
    }
    if (filter?.fechaFin) {
      params = params.set('fechaFin', filter.fechaFin);
    }
    return params;
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    return throwError(() => error);
  }
}
