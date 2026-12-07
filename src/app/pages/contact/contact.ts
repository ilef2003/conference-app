import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

/**
 * Page Contact — page unique, URL directe : /contact
 */
@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  name = '';
  email = '';
  message = '';

  sent = signal(false);

  send(): void {
    if (!this.name.trim() || !this.email.trim() || !this.message.trim()) {
      return;
    }
    this.sent.set(true);
    this.name = '';
    this.email = '';
    this.message = '';
  }
}
