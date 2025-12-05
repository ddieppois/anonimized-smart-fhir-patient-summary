import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {PhsaAuthenticationService} from '../../../services/authentication/phsa-authentication.service';

@Component({
  selector: 'app-phsa-oauth',
  standalone: true,
  templateUrl: './phsa-oauth.component.html',
  styleUrls: ['./phsa-oauth.component.css']
})
export class PhsaOAuthComponent implements OnInit {

  constructor(
    private phsaAuthService: PhsaAuthenticationService,
    private router: Router
  ) {
  }

  async ngOnInit(): Promise<void> {
    const authCode = this.phsaAuthService.getAuthorizationCodeFromUrl();

    if (!authCode) {
      console.error('Authorization code missing in PHSA URL.');
      await this.router.navigate(['/auth-error'], {
        queryParams: {from: window.location.href}
      });
      return;
    }

    try {
      await this.phsaAuthService.exchangeCodeForToken(authCode);
      await this.router.navigate(['/']);
    } catch (error) {
      console.error('Error during PHSA authentication:', error);
      await this.router.navigate(['/auth-error'], {
        queryParams: {from: window.location.href}
      });
    }
  }
}
