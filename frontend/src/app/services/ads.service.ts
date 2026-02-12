import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { Ad, UpdateAd } from '../models/ad';

const API = '/api/ads';

export interface CreateAdPayload {
  name: string;
  text_content?: string | null;
  audio?: File | null;
  video?: File | null;
}

@Injectable({ providedIn: 'root' })
export class AdsService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Ad[]> {
    return this.http.get<Ad[]>(API);
  }

  getById(id: string): Observable<Ad> {
    return this.http.get<Ad>(`${API}/${id}`);
  }

  create(payload: CreateAdPayload): Observable<Ad> {
    const form = new FormData();
    form.set('name', payload.name);
    if (payload.text_content != null && payload.text_content !== '') {
      form.set('text_content', payload.text_content);
    }
    if (payload.audio) form.set('audio', payload.audio);
    if (payload.video) form.set('video', payload.video);
    return this.http.post<Ad>(API, form);
  }

  update(id: string, payload: UpdateAd & { audio?: File | null; video?: File | null }): Observable<Ad> {
    const form = new FormData();
    if (payload.name !== undefined) form.set('name', payload.name);
    if (payload.text_content !== undefined) form.set('text_content', payload.text_content ?? '');
    if (payload.audio) form.set('audio', payload.audio);
    if (payload.video) form.set('video', payload.video);
    return this.http.put<Ad>(`${API}/${id}`, form);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }
}
