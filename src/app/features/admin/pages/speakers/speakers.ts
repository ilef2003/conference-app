import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Speaker {
  id: number;
  name: string;
  topic: string;
}

@Component({
  selector: 'app-admin-speakers',
  imports: [FormsModule],
  templateUrl: './speakers.html',
})
export class Speakers {
  speakers = signal<Speaker[]>([
    { id: 1, name: 'Rania Ben Salah', topic: 'Architecture Angular' },
    { id: 2, name: 'Mehdi Trabelsi', topic: 'Signals avancés' },
  ]);

  newName = '';
  newTopic = '';

  add(): void {
    if (!this.newName.trim() || !this.newTopic.trim()) return;
    this.speakers.update((list) => [
      ...list,
      { id: list.length + 1, name: this.newName, topic: this.newTopic },
    ]);
    this.newName = '';
    this.newTopic = '';
  }

  remove(id: number): void {
    this.speakers.update((list) => list.filter((s) => s.id !== id));
  }
}
