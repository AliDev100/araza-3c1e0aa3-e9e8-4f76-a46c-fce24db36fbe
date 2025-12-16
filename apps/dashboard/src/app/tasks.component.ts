import { Component, OnInit } from '@angular/core';
import { TasksService } from './services/tasks.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-tasks',
  template: `
    <div class="bg-white p-4 rounded shadow">
      <div class="flex gap-2 mb-4">
        <input [(ngModel)]="title" placeholder="New task title" class="flex-1 border p-2 rounded" />
        <select [(ngModel)]="category" class="border p-2 rounded">
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Other">Other</option>
        </select>
        <button (click)="create()" class="bg-green-600 text-white px-3 rounded">Add</button>
      </div>
      <ul>
        <li *ngFor="let t of tasks" class="p-2 border-b flex justify-between items-center">
          <div>
            <div class="font-semibold">{{ t.title }}</div>
            <div class="text-sm text-gray-600">{{ t.description }}</div>
          </div>
          <div class="flex gap-2">
            <button (click)="delete(t.id)" class="text-red-600">Delete</button>
          </div>
        </li>
      </ul>
    </div>
  `
})
export class TasksComponent implements OnInit {
  tasks: any[] = [];
  title = '';
  category = 'Work';

  constructor(private svc: TasksService, public auth: AuthService) {}

  ngOnInit() {
    this.load();
  }

  async load() {
    this.tasks = await this.svc.list();
  }

  async create() {
    if (!this.title) return;
    await this.svc.create({ title: this.title, category: this.category });
    this.title = '';
    await this.load();
  }

  async delete(id: string) {
    await this.svc.delete(id);
    await this.load();
  }
}
