import { Component, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-payment',
  imports: [FormsModule],
  templateUrl: './payment.html',
})
export class Payment {
  cardNumber = signal('');
  amount = signal(0);

  readonly canPay = computed(
    () => this.cardNumber().length === 16 && this.amount() > 0
  );

  readonly maskedCard = computed(() =>
    this.cardNumber().replace(/\d(?=\d{4})/g, '*')
  );
}
