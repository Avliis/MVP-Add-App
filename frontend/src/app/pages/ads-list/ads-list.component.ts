import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdsService } from '../../services/ads.service';
import type { Ad } from '../../models/ad';

@Component({
  selector: 'app-ads-list',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>Advertisements</h1>
    @if (loading) {
      <p class="muted">Loading…</p>
    } @else if (error) {
      <p class="error-message">{{ error }}</p>
    } @else if (ads.length === 0) {
      <p class="muted">No ads yet. <a routerLink="/new">Create one</a>.</p>
    } @else {
      <div class="list">
        @for (ad of ads; track ad.id) {
          <div class="card ad-card">
            <div class="ad-header">
              <h2 class="ad-name">{{ ad.name }}</h2>
              <div class="ad-actions">
                <a [routerLink]="['/edit', ad.id]" class="btn btn-secondary">Edit</a>
                <button type="button" class="btn btn-danger" (click)="delete(ad)">Delete</button>
              </div>
            </div>
            <div class="ad-media-badges">
              @if (ad.text_content) { <span class="badge badge-text">Text</span> }
              @if (ad.audio_url) { <span class="badge badge-audio">Audio</span> }
              @if (ad.video_url) { <span class="badge badge-video">Video</span> }
            </div>
            @if (ad.text_content) {
              <p class="ad-text">{{ ad.text_content }}</p>
            }
            @if (ad.audio_url) {
              <div class="ad-media">
                <strong>Audio:</strong>
                <audio controls [src]="ad.audio_url" preload="metadata"></audio>
              </div>
            }
            @if (ad.video_url) {
              <div class="ad-media">
                <strong>Video:</strong>
                <video controls [src]="ad.video_url" preload="metadata"></video>
              </div>
            }
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .muted { color: var(--muted); }
    .ad-card .ad-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 0.75rem;
    }
    .ad-name { margin: 0; font-size: 1.1rem; }
    .ad-actions { display: flex; gap: 0.5rem; flex-shrink: 0; }
    .ad-media-badges { margin-bottom: 0.5rem; }
    .ad-media-badges .badge { margin-right: 0.35rem; }
    .ad-text { margin: 0 0 0.5rem; color: var(--muted); font-size: 0.95rem; white-space: pre-wrap; }
    .ad-media { margin: 0.5rem 0; }
    .ad-media audio, .ad-media video { display: block; margin-top: 0.25rem; max-width: 100%; }
  `],
})
export class AdsListComponent implements OnInit {
  ads: Ad[] = [];
  loading = true;
  error: string | null = null;

  constructor(private adsService: AdsService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;
    this.adsService.getAll().subscribe({
      next: (list) => {
        this.ads = list;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.error || 'Failed to load ads';
        this.loading = false;
      },
    });
  }

  delete(ad: Ad): void {
    if (!confirm(`Delete ad "${ad.name}"?`)) return;
    this.adsService.delete(ad.id).subscribe({
      next: () => this.load(),
      error: (err) => alert(err?.error?.error || 'Failed to delete'),
    });
  }
}
