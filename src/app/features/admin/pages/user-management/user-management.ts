import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface AppUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

@Component({
  selector: 'app-admin-user-management',
  imports: [FormsModule],
  templateUrl: './user-management.html',
})
export class UserManagement {
  users = signal<AppUser[]>([
    { id: 1, name: 'Ahmed', email: 'ahmed@email.com', role: 'user' },
    { id: 2, name: 'Sarra', email: 'sarra@email.com', role: 'admin' },
    { id: 3, name: 'Sami', email: 'sami@email.com', role: 'user' },
  ]);

  search = '';
  filter = signal<'all' | 'admin' | 'user'>('all');

  readonly filtered = () => {
    const term = this.search.trim().toLowerCase();
    return this.users().filter(
      (u) =>
        (this.filter() === 'all' || u.role === this.filter()) &&
        (u.name.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term))
    );
  };

  setFilter(f: 'all' | 'admin' | 'user'): void {
    this.filter.set(f);
  }

  toggleRole(id: number): void {
    this.users.update((list) =>
      list.map((u) =>
        u.id === id
          ? { ...u, role: u.role === 'admin' ? 'user' : 'admin' }
          : u
      )
    );
  }

  remove(id: number): void {
    this.users.update((list) => list.filter((u) => u.id !== id));
  }
}
