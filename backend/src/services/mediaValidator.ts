/**
 * Business rule: each ad may contain at most two media types (text, audio, video).
 * Registering all three simultaneously must be blocked.
 */
export function countMediaTypes(input: {
  text_content?: string | null;
  audio_url?: string | null;
  video_url?: string | null;
}): number {
  let count = 0;
  if (input.text_content != null && String(input.text_content).trim() !== '') count++;
  if (input.audio_url != null && String(input.audio_url).trim() !== '') count++;
  if (input.video_url != null && String(input.video_url).trim() !== '') count++;
  return count;
}

export function validateMediaTypes(input: {
  text_content?: string | null;
  audio_url?: string | null;
  video_url?: string | null;
}): { valid: boolean; message?: string } {
  const count = countMediaTypes(input);
  if (count > 2) {
    return {
      valid: false,
      message: 'An ad may contain at most two media types (text, audio, video). All three cannot be set simultaneously.',
    };
  }
  return { valid: true };
}
