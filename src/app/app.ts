import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Navbar } from './layout/navbar/navbar';
import { Footer } from './layout/footer/footer';

/**
 * Shell de l'application (eager).
 *
 * Seuls le layout partagé (header, navbar, footer) et le router-outlet
 * sont chargés au démarrage. Toutes les fonctionnalités sont lazy.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Navbar, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
