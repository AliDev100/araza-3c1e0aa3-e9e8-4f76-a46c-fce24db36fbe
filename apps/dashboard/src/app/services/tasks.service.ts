import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TasksService {
  constructor(private http: HttpClient) {}

  list(): Observable<any[]> {
    return this.http.get<any[]>('/api/tasks');
  }

  create(payload: { title: string; category: string }) {
    return this.http.post('/api/tasks', payload);
  }

  delete(id: string) {
    return this.http.delete(`/api/tasks/${id}`);
  }

  reorder(ids: string[]) {
    return this.http.post('/api/tasks/reorder', { ids });
  }
}
