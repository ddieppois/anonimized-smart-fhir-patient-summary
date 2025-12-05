import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {v4 as uuidv4} from 'uuid';
import {jwtDecode} from 'jwt-decode';
import {lastValueFrom} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class PhsaAuthenticationService {

  private codeVerifier: string | null = null;
  private state: string = uuidv4();
  private clientId: string = '';
  private authorizationEndpoint: string = '';
  private tokenEndpoint: string = '';

  constructor(private http: HttpClient) {
    this.clientId = localStorage.getItem('phsa-clientId') || '';
    this.authorizationEndpoint = localStorage.getItem('phsa-authorization_endpoint') || '';
    this.tokenEndpoint = localStorage.getItem('phsa-token_endpoint') || '';
  }

  /**
   * Initialize OAuth flow by fetching `iss`, endpoints, and launch code dynamically.
   */
  public async initialize(patientId: string, patientPhn: string): Promise<void> {
    let iss = environment.oAuth.phsaIssAuthUrl;

    if (iss) {
      try {
        const configUrl = `${iss}/.well-known/smart-configuration`;
        const config = await lastValueFrom(this.http.get<any>(configUrl));

        this.authorizationEndpoint = config.authorization_endpoint;
        this.tokenEndpoint = config.token_endpoint;

        localStorage.setItem('phsa-authorization_endpoint', this.authorizationEndpoint);
        localStorage.setItem('phsa-token_endpoint', this.tokenEndpoint);

        this.clientId = this.getClientIdForIss(iss);
        localStorage.setItem('phsa-clientId', this.clientId);

      } catch (error) {
        console.error('Error fetching OAuth configuration or launch code:', error);
        throw error;
      }
    } else {
      throw new Error('Missing iss parameter in the URL (PHSA)');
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
  public async login(launchCode: String): Promise<void> {
    this.codeVerifier = this.generateCodeVerifier();
    localStorage.setItem('phsa-code_verifier', this.codeVerifier);

    const codeChallenge = await this.generateCodeChallenge(this.codeVerifier);

    window.location.href = `${this.authorizationEndpoint}` +
      `?response_type=code` +
      `&client_id=${this.clientId}` +
      `&redirect_uri=${encodeURIComponent(environment.oAuth.phsaCallbackUrl)}` +
      `&scope=${encodeURIComponent(environment.oAuth.phsaScope)}` +
      `&launch=${launchCode}` +
      `&aud=${environment.oAuth.phsaIssAuthUrl}` +
      `&code_challenge=${codeChallenge}` +
      `&code_challenge_method=S256` +
      `&state=${this.state}`;
  }

  /**
   * Exchange authorization code for access and refresh tokens.
   */
  public exchangeCodeForToken(authCode: string): Promise<any> {
    const storedCodeVerifier = localStorage.getItem('phsa-code_verifier');

    if (!storedCodeVerifier) {
      throw new Error('No code_verifier found.');
    }

    const body = new URLSearchParams();
    body.set('grant_type', 'authorization_code');
    body.set('client_id', this.clientId);
    body.set('redirect_uri', environment.oAuth.phsaCallbackUrl);
    body.set('code', authCode);
    body.set('code_verifier', storedCodeVerifier);

    const headers = new HttpHeaders({'Content-Type': 'application/x-www-form-urlencoded'});

    return lastValueFrom(this.http.post(this.tokenEndpoint, body.toString(), {headers}))
      .then((response: any) => {
        localStorage.setItem('phsa-access_token', response.access_token);
        localStorage.setItem('phsa-refresh_token', response.refresh_token);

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
    const token = localStorage.getItem('phsa-access_token');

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
