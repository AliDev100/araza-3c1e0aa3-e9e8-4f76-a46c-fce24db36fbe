import { Component, OnInit } from '@angular/core';
import { TasksService } from './services/tasks.service';
import { AuthService } from './services/auth.service';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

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

      <div cdkDropList (cdkDropListDropped)="drop($event)">
        <div *ngFor="let t of tasks" cdkDrag class="p-2 border-b flex justify-between items-center">
          <div>
            <div class="font-semibold">{{ t.title }}</div>
            <div class="text-sm text-gray-600">{{ t.description }}</div>
          </div>
          <div class="flex gap-2">
            <button (click)="delete(t.id)" class="text-red-600">Delete</button>
          </div>
        </div>
      </div>

      <div class="mt-4">
        <canvas baseChart [data]="chartData" [options]="chartOptions"></canvas>
      </div>
    </div>
  `
})
export class TasksComponent implements OnInit {
  tasks: any[] = [];
  title = '';
  category = 'Work';
  chartData: any = { labels: [], datasets: [{ data: [] }] };
  chartOptions = { responsive: true };

  constructor(private svc: TasksService, public auth: AuthService) {}

  ngOnInit() { this.load(); }

  load() {
    this.svc.list().subscribe((r: any[]) => {
      this.tasks = r || [];
      const counts = this.tasks.reduce((acc: any, t: any) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc; }, {});
      this.chartData.labels = Object.keys(counts);
      this.chartData.datasets[0].data = Object.values(counts);
    });
  }

  create() {
    if (!this.title) return;
    this.svc.create({ title: this.title, category: this.category }).subscribe(()=>{ this.title=''; this.load(); });
  }

  delete(id: string) { this.svc.delete(id).subscribe(()=>this.load()); }

  drop(e: CdkDragDrop<string[]>){
    moveItemInArray(this.tasks, e.previousIndex, e.currentIndex);
    const ids = this.tasks.map(t => t.id);
    this.svc.reorder(ids).subscribe();
  }
}
