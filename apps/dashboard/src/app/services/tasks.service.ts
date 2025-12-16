import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class TasksService {
  constructor(private http: HttpClient) {}

  async list() {
    return this.http.get<any[]>('/api/tasks').toPromise();
  }

  async create(payload: { title: string; category: string }) {
    return this.http.post('/api/tasks', payload).toPromise();
  }

  async delete(id: string) {
    return this.http.delete(`/api/tasks/${id}`).toPromise();
  }
}
