/**
 * Ad entity: supports text, audio, and video media.
 * Business rule: at most two media types per ad (all three is forbidden).
 */
export type MediaType = 'text' | 'audio' | 'video';

export interface Ad {
  id: string;
  name: string;
  /** Text media content (optional) */
  text_content: string | null;
  /** Audio media URL (optional) */
  audio_url: string | null;
  /** Video media URL (optional) */
  video_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateAdInput {
  name: string;
  text_content?: string | null;
  audio_url?: string | null;
  video_url?: string | null;
}

export interface UpdateAdInput {
  name?: string;
  text_content?: string | null;
  audio_url?: string | null;
  video_url?: string | null;
}
