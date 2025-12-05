import { Injectable } from '@angular/core';
import { environment } from "../../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { map, Observable, catchError, retry, throwError, delay, concatMap, of } from "rxjs";
import { ValueSetData } from "../../../models/value-set-data";

@Injectable({
  providedIn: 'root'
})
export class HapiValueSetExpanderService {
  private hapiValueSetExpanderUrl = environment.hapiValueSetExpanderUrl;

  constructor(private http: HttpClient) {}

  fetchValueSet<T>(valueSetUrl: string): Observable<T[]> {
    const url = `${this.hapiValueSetExpanderUrl}${valueSetUrl}`;

    return this.http.get<any>(url).pipe(
      map(response => {
        if (response?.expansion?.contains) {
          return response.expansion.contains.map((item: any) => ({
            system: item.system,
            code: item.code,
            display: item.display
          })) as T[];
        }
        return [];
      }),
      retry({
        count: 3,
        delay: (error, retryCount) => {
          console.warn(`Retrying attempt ${retryCount + 1} after 5 seconds due to error:`, error);
          return of(error).pipe(delay(5000));
        }
      }),
      catchError(error => {
        console.error('All retry attempts failed. Final error:', error);
        return throwError(() => new Error('Failed to fetch ValueSet data.'));
      })
    );
  }

  fetchAdministrativeGenderValueSet(): Observable<ValueSetData[]> {
    return this.fetchValueSet<ValueSetData>('http://hl7.org/fhir/ValueSet/administrative-gender');
  }

  fetchPractitionerQualificationValueSet(): Observable<ValueSetData[]> {
    return this.fetchValueSet<ValueSetData>('http://terminology.hl7.org/ValueSet/v2-2.3.1-0360');
  }

  fetchLanguagesValueSet(): Observable<ValueSetData[]> {
    return this.fetchValueSet<ValueSetData>('http://hl7.org/fhir/ValueSet/languages');
  }

  fetchRelationshipValueSet(): Observable<ValueSetData[]> {
    return this.fetchValueSet<ValueSetData>('http://hl7.org/fhir/ValueSet/patient-contactrelationship');
  }
}
