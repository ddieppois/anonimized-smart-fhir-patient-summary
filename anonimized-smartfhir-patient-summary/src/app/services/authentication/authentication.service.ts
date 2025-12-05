import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {v4 as uuidv4} from 'uuid';
import {jwtDecode} from 'jwt-decode';
import {lastValueFrom} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  private codeVerifier: string | null = null;
  private state: string = uuidv4();
  private clientId: string = '';
  private authorizationEndpoint: string = '';
  private tokenEndpoint: string = '';
  private launchCode: string = '';

  constructor(private http: HttpClient) {
    this.clientId = localStorage.getItem('clientId') || '';
    this.authorizationEndpoint = localStorage.getItem('authorization_endpoint') || '';
    this.tokenEndpoint = localStorage.getItem('token_endpoint') || '';
  }

  /**
   * Initialize OAuth flow by fetching `iss` and endpoints dynamically.
   */
  public async initialize(): Promise<void> {
    const urlParams = new URLSearchParams(window.location.search);
    let iss = urlParams.get('iss');
    this.launchCode = urlParams.get('launch') || '';

    if (iss && this.launchCode) {
      try {
        if (!iss.endsWith('/')) {
          iss = `${iss}/`;
        }
        const configUrl = `${iss}.well-known/smart-configuration`;
        const config = await lastValueFrom(this.http.get<any>(configUrl));

        this.authorizationEndpoint = config.authorization_endpoint;
        this.tokenEndpoint = config.token_endpoint;

        localStorage.setItem('authorization_endpoint', this.authorizationEndpoint);
        localStorage.setItem('token_endpoint', this.tokenEndpoint);

        this.clientId = this.getClientIdForIss(iss);
        localStorage.setItem('clientId', this.clientId);
      } catch (error) {
        console.error('Error fetching OAuth configuration:', error);
        throw error;
      }
    } else {
      throw new Error('This application must be launched from inside an open patient chart');
    }
  }

  /**
   * Retrieve `clientId` from the environment configuration based on `iss`.
   */
  private getClientIdForIss(iss: string): string {
    return environment.oAuth.issClientMapping[iss] || '';
  }

  /**
   * Generate a PKCE code verifier.
   */
  private generateCodeVerifier(): string {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...array))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  /**
   * Generate a PKCE code challenge based on the code verifier using SHA-256.
   */
  private async generateCodeChallenge(codeVerifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return btoa(String.fromCharCode(...new Uint8Array(digest)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  /**
   * Redirect to the authorization endpoint for OAuth login.
   */
  public async login(): Promise<void> {
    try {
      // Ensure that OAuth configuration is loaded.
      await this.initialize();
    } catch (error: any) {
      throw new Error(error?.message || 'Initialization failed. Please start the application from within an open patient chart.');
    }

    // If initialization succeeds, proceed with login.
    this.codeVerifier = this.generateCodeVerifier();
    localStorage.setItem('code_verifier', this.codeVerifier);

    const codeChallenge = await this.generateCodeChallenge(this.codeVerifier);

    window.location.href = `${this.authorizationEndpoint}` +
      `?response_type=code` +
      `&client_id=${this.clientId}` +
      `&redirect_uri=${encodeURIComponent(environment.oAuth.callbackUrl)}` +
      `&scope=${encodeURIComponent(environment.oAuth.scope)}` +
      `&launch=${this.launchCode}` +
      `&code_challenge=${codeChallenge}` +
      `&code_challenge_method=S256` +
      `&state=${this.state}`;
  }

  private decodeToken(token: string): any {
    try {
      return jwtDecode(token);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  public getPatientIdFromToken(token: string): string {
    const decodedToken = this.decodeToken(token);
    return decodedToken?.context?.patient || '';
  }

  public getPractitionerIdFromToken(token: string): string {
    const decodedToken = this.decodeToken(token);
    return decodedToken?.context?.practitioner || '';
  }

  /**
   * Exchange authorization code for access and refresh tokens.
   */
  public exchangeCodeForToken(authCode: string): Promise<any> {
    const storedCodeVerifier = localStorage.getItem('code_verifier');

    if (!storedCodeVerifier) {
      throw new Error('No code_verifier found.');
    }

    const body = new URLSearchParams();
    body.set('grant_type', 'authorization_code');
    body.set('client_id', this.clientId);
    body.set('redirect_uri', environment.oAuth.callbackUrl);
    body.set('code', authCode);
    body.set('code_verifier', storedCodeVerifier);

    const headers = new HttpHeaders({'Content-Type': 'application/x-www-form-urlencoded'});

    return this.http.post(this.tokenEndpoint, body.toString(), {headers})
      .toPromise()
      .then((response: any) => {
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('refresh_token', response.refresh_token);

        return response;
      }).catch(error => {
        console.error('Error exchanging code for token:', error);
        throw error;
      });
  }

  /**
   * Check if the token is expired by decoding it.
   * @returns `true` if the token is expired or missing; otherwise, `false`.
   */
  public isTokenExpired(): boolean {
    const token = localStorage.getItem('access_token');

    if (!token) {
      console.warn('Token not found in local storage.');
      return true;
    }

    try {
      const decodedToken: any = jwtDecode(token);
      const currentTime = Math.floor(Date.now() / 1000);

      // Check if the expiration field exists and compare it with the current time
      return decodedToken.exp ? decodedToken.exp < currentTime : true;
    } catch (error) {
      console.error('Error decoding token:', error);
      return true;
    }
  }

  /**
   * Get the authorization code from the URL after redirect.
   */
  public getAuthorizationCodeFromUrl(): string | null {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('code');
  }
}
