import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../../services/authentication/authentication.service';

@Component({
  selector: 'app-oscar-authentication',
  standalone: true,
  templateUrl: './oscar-authentication.component.html',
  styleUrls: ['./oscar-authentication.component.css']
})
export class OscarAuthenticationComponent implements OnInit {

  constructor(
    private authService: AuthenticationService,
    private router: Router
  ) {
  }

  async ngOnInit(): Promise<void> {
    const authCode = this.authService.getAuthorizationCodeFromUrl();

    if (!authCode) {
      console.error('Authorization code missing in URL.');
      await this.router.navigate(['/auth-error'], {
        queryParams: {from: window.location.href}
      });
      return;
    }

    try {
      await this.authService.exchangeCodeForToken(authCode);
      await this.router.navigate(['/']);
    } catch (error) {
      console.error('Error during Oscar authentication:', error);
      await this.router.navigate(['/auth-error'], {
        queryParams: {from: window.location.href}
      });
    }
  }
}
