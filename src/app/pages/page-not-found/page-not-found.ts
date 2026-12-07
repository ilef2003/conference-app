import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Page 404 — affichée pour toute URL inexistante (route wildcard '**').
 */
@Component({
  selector: 'app-page-not-found',
  imports: [RouterLink],
  templateUrl: './page-not-found.html',
  styleUrl: './page-not-found.css',
})
export class PageNotFound {}
