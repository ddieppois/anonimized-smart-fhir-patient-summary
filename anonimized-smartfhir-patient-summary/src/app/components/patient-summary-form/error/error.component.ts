import {Component} from '@angular/core';
import {ActivatedRoute, RouterLink} from '@angular/router';

@Component({
  selector: 'app-error',
  standalone: true,
  templateUrl: './error.component.html',
  imports: [
    RouterLink
  ],
  styleUrls: ['./error.component.scss']
})
export class ErrorComponent {
  previousUrl: string = '';

  constructor(private route: ActivatedRoute) {
    this.route.queryParams.subscribe(params => {
      this.previousUrl = params['from'] || 'Unknown';
    });
  }
}
