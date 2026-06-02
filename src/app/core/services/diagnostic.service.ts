import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { IcdSearchResult } from '../models/diagnosis.model';

@Injectable({ providedIn: 'root' })
export class DiagnosticService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/diagnostics';

  search(query: string): Observable<IcdSearchResult[]> {
    if (!query || query.trim().length < 2) {
      return of([]);
    }
    return this.http
      .get<IcdSearchResult[]>(`${this.baseUrl}/search`, {
        params: { query: query.trim() },
      })
      .pipe(catchError(this.handleError));
  }

  searchFlexible(query: string): Observable<IcdSearchResult[]> {
    if (!query || query.trim().length < 2) {
      return of([]);
    }
    return this.http
      .get<IcdSearchResult[]>(`${this.baseUrl}/search/flexible`, {
        params: { query: query.trim() },
      })
      .pipe(catchError(this.handleError));
  }

  /**
   * Searches standard first, falls back to flexible if no results.
   */
  searchWithFallback(query: string): Observable<IcdSearchResult[]> {
    if (!query || query.trim().length < 2) {
      return of([]);
    }
    return this.search(query).pipe(
      switchMap((results) => {
        if (results.length === 0) {
          return this.searchFlexible(query);
        }
        return of(results);
      }),
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    return throwError(() => error);
  }
}
