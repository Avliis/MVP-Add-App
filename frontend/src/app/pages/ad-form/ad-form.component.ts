import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdsService, CreateAdPayload } from '../../services/ads.service';
import type { Ad } from '../../models/ad';

@Component({
  selector: 'app-ad-form',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <h1>{{ isEdit ? 'Edit Ad' : 'New Ad' }}</h1>
    @if (loading && isEdit) {
      <p class="muted">Loading…</p>
    } @else {
      <form (ngSubmit)="onSubmit()" class="form">
        <div class="form-group">
          <label for="name">Name *</label>
          <input id="name" name="name" [(ngModel)]="name" required maxlength="255" placeholder="Ad name" />
        </div>
        <div class="form-group">
          <label for="text_content">Text content</label>
          <textarea id="text_content" name="text_content" [(ngModel)]="text_content" placeholder="Optional text"></textarea>
          <p class="form-hint">At most 2 media types (text, audio, video) per ad. Upload files below.</p>
        </div>
        <div class="form-group">
          <label for="audio_file">Audio file</label>
          <input id="audio_file" name="audio_file" type="file" accept=".mp3,.wav,.ogg,.m4a,.aac" (change)="onAudioFile($event)" />
          @if (audioFileName) { <span class="file-name">{{ audioFileName }}</span> }
          @if (isEdit && adHasAudio) { <p class="form-hint">Leave empty to keep current audio.</p> }
        </div>
        <div class="form-group">
          <label for="video_file">Video file</label>
          <input id="video_file" name="video_file" type="file" accept=".mp4,.webm,.ogg,.mov,.avi" (change)="onVideoFile($event)" />
          @if (videoFileName) { <span class="file-name">{{ videoFileName }}</span> }
          @if (isEdit && adHasVideo) { <p class="form-hint">Leave empty to keep current video.</p> }
        </div>
        @if (error) {
          <p class="error-message">{{ error }}</p>
        }
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="saving">{{ saving ? 'Saving…' : (isEdit ? 'Update' : 'Create') }}</button>
          <a routerLink="/" class="btn btn-secondary">Cancel</a>
        </div>
      </form>
    }
  `,
  styles: [`
    .muted { color: var(--muted); }
    .form { max-width: 520px; }
    .form-actions { display: flex; gap: 0.75rem; margin-top: 1.25rem; }
    .file-name { font-size: 0.9rem; color: var(--muted); margin-left: 0.5rem; }
  `],
})
export class AdFormComponent implements OnInit {
  id: string | null = null;
  isEdit = false;
  name = '';
  text_content: string | null = null;
  audioFile: File | null = null;
  videoFile: File | null = null;
  audioFileName = '';
  videoFileName = '';
  adHasAudio = false;
  adHasVideo = false;
  loading = false;
  saving = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private adsService: AdsService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = id;
      this.isEdit = true;
      this.loading = true;
      this.adsService.getById(id).subscribe({
        next: (ad: Ad) => {
          this.name = ad.name;
          this.text_content = ad.text_content ?? null;
          this.adHasAudio = !!ad.audio_url;
          this.adHasVideo = !!ad.video_url;
          this.loading = false;
        },
        error: (err) => {
          this.error = err?.error?.error || 'Failed to load ad';
          this.loading = false;
        },
      });
    }
  }

  onAudioFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.audioFile = file ?? null;
    this.audioFileName = file ? file.name : '';
  }

  onVideoFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.videoFile = file ?? null;
    this.videoFileName = file ? file.name : '';
  }

  onSubmit(): void {
    this.error = null;
    const hasText = this.text_content != null && this.text_content.trim() !== '';
    const hasAudio = !!this.audioFile || (this.isEdit && this.adHasAudio);
    const hasVideo = !!this.videoFile || (this.isEdit && this.adHasVideo);
    const count = (hasText ? 1 : 0) + (hasAudio ? 1 : 0) + (hasVideo ? 1 : 0);
    if (count > 2) {
      this.error = 'At most 2 media types (text, audio, video) per ad.';
      return;
    }
    this.saving = true;
    if (this.isEdit && this.id) {
      this.adsService.update(this.id, {
        name: this.name.trim(),
        text_content: this.text_content?.trim() || null,
        audio: this.audioFile ?? undefined,
        video: this.videoFile ?? undefined,
      }).subscribe({
        next: () => this.router.navigate(['/']),
        error: (err) => {
          this.error = err?.error?.error || 'Request failed';
          this.saving = false;
        },
      });
    } else {
      const payload: CreateAdPayload = {
        name: this.name.trim(),
        text_content: this.text_content?.trim() || null,
        audio: this.audioFile ?? undefined,
        video: this.videoFile ?? undefined,
      };
      this.adsService.create(payload).subscribe({
        next: () => this.router.navigate(['/']),
        error: (err) => {
          this.error = err?.error?.error || 'Request failed';
          this.saving = false;
        },
      });
    }
  }
}
