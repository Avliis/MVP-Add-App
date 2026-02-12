-- Ads table: name + optional text, audio URL, video URL (max 2 media types enforced in app)
CREATE TABLE IF NOT EXISTS ads (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(255) NOT NULL,
  text_content TEXT,
  audio_url  VARCHAR(2048),
  video_url  VARCHAR(2048),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ads_created_at ON ads (created_at DESC);
