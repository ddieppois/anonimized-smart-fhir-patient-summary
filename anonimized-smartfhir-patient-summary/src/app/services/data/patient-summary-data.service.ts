import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from "@angular/common/http";
import {BehaviorSubject, map, Observable, tap} from "rxjs";
import {environment} from '../../../environments/environment';
import {PatientSummaryResponse} from "../../models/patient-summary-response";
import {ImmunizationData} from "../../models/immunization-data";
import {PHSAPatient} from "../../models/phsapatient";

@Injectable({
  providedIn: 'root'
})
export class PatientSummaryDataService {
  private apiUrl = `${environment.apiUrl}/api/patient`;
  private patientSummarySubject = new BehaviorSubject<PatientSummaryResponse | null>(null);
  private immunizationSubject = new BehaviorSubject<ImmunizationData[] | null>(null);

  constructor(private http: HttpClient) {
  }

  /**
   * Fetch patient summary data from the server
   * @param authToken - Authorization token
   */
  fetchPatientSummaryData(authToken: string): Observable<PatientSummaryResponse> {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${authToken}`);

    return this.http.get<PatientSummaryResponse>(`${this.apiUrl}`, {
      headers
    }).pipe(
      tap(data => this.patientSummarySubject.next(data))
    );
  }

  /**
   * Fetch patient demographics (last name & date of birth) from PHSA
   * @param patientPhn - Patient PHN (personal health number)
   * @param authToken - Authorization token
   */
  fetchPhsaPatientDemographics(patientPhn: string, authToken: string): Observable<PHSAPatient> {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${authToken}`);
    return this.http.get<PHSAPatient>(`${this.apiUrl}/${patientPhn}/phsa/demographics`, {headers});
  }

  /**
   * Retrieve test patient summary for testing purposes
   */
  getTestPatientSummary(): Observable<PatientSummaryResponse> {
    return this.http.get<PatientSummaryResponse>(`${this.apiUrl}/test-summary`).pipe(
      tap((data: PatientSummaryResponse) => {
        // Update patient summary subject
        this.patientSummarySubject.next(data);

        // Extract immunization data from the test patient summary and update immunizationSubject
        const immunizationData = data?.immunizationData?.immunizationDataList || [];
        this.immunizationSubject.next(immunizationData);
      })
    );
  }

  /**
   * Fetch immunization data for the given patient PHN
   * @param patientPhn - Patient PHN (personal health number) to fetch immunization data for
   * @param authToken - Authorization token
   * @returns Observable containing the list of ImmunizationData
   */
  fetchImmunizationData(patientPhn: string, authToken: string): Observable<ImmunizationData[]> {
    const headers = new HttpHeaders()
      .set('Authorization', `Bearer ${authToken}`);

    return this.http.get<ImmunizationData[]>(`${this.apiUrl}/${patientPhn}/phsa`, {headers}).pipe(
      tap(data => this.immunizationSubject.next(data))
    );
  }

  getPatientSummaryData(): Observable<PatientSummaryResponse | null> {
    return this.patientSummarySubject.asObservable();
  }

  getImmunizationData(): Observable<ImmunizationData[] | null> {
    return this.immunizationSubject.asObservable();
  }

  /**
   * Request PDF representation of patient summary data
   * @param patientSummary - The patient summary data
   * @param orientation - The orientation of the PDF (PORTRAIT or LANDSCAPE)
   */
  generatePdf(patientSummary: PatientSummaryResponse, orientation: string): Observable<Blob> {
    const headers = new HttpHeaders({'Content-Type': 'application/json'});
    return this.http.post(`${this.apiUrl}/generate-pdf`, patientSummary, {
      headers,
      params: {orientation},
      responseType: 'blob'
    });
  }

  /**
   * Generate a FHIR bundle for the patient summary data
   * @param patientSummary - The patient summary data to be sent to the backend
   * @param authToken - Authorization token
   * @returns An observable containing the FHIR bundle JSON response
   */
  processSummaryToCommunication(patientSummary: PatientSummaryResponse, authToken: string): Observable<string> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    });

    return this.http.post<string>(`${environment.apiUrl}/api/communication`, patientSummary, {headers});
  }

  /**
   * Sends a FHIR bundle to a specified FHIR server endpoint.
   * @param bundleJson - The JSON representation of the FHIR Bundle.
   * @param bundleEndpointUrl - The URL of the FHIR server endpoint (e.g., "http://localhost:8085/fhir/Bundle").
   * @returns An observable containing the response from the backend.
   */
  sendFhirBundle(bundleJson: string, bundleEndpointUrl: string): Observable<{ message?: string; error?: string }> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const params = new HttpParams().set('url', bundleEndpointUrl);

    return this.http.post<{ message?: string; error?: string }>(`${environment.apiUrl}/api/send-bundle`, bundleJson, {
      headers,
      params
    });
  }

  /**
   * Fetch patient summary data from a FHIR Bundle URL
   * @param bundleUrl - URL of the FHIR Bundle
   */
  fetchPatientSummaryFromBundleUrl(bundleUrl: string): Observable<PatientSummaryResponse> {
    const params = new HttpParams().set('bundleUrl', bundleUrl);

    return this.http.get<PatientSummaryResponse>(`${environment.apiUrl}/api/decode-bundle`, {params}).pipe(
      tap((data: PatientSummaryResponse) => {
        this.patientSummarySubject.next(data);

        // Extract immunization data from the response and update immunizationSubject
        const immunizationData = data?.immunizationData?.immunizationDataList || [];
        this.immunizationSubject.next(immunizationData);
      })
    );
  }

  /**
   * Clears the patient summary data by setting the BehaviorSubject to null.
   */
  resetPatientSummaryData(): void {
    this.patientSummarySubject.next(null);
  }

}
