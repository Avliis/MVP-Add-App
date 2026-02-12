export interface Ad {
  id: string;
  name: string;
  text_content: string | null;
  audio_url: string | null;
  video_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateAd {
  name: string;
  text_content?: string | null;
  audio_url?: string | null;
  video_url?: string | null;
}

export interface UpdateAd {
  name?: string;
  text_content?: string | null;
  audio_url?: string | null;
  video_url?: string | null;
}
