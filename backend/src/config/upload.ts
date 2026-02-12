import path from 'path';
import multer from 'multer';
import fs from 'fs';

const tempDir = path.join(process.cwd(), 'uploads', 'temp');
const adsDir = path.join(process.cwd(), 'uploads', 'ads');

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function removeFilesInDir(dir: string, prefix: string): void {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith(prefix)) {
      fs.unlinkSync(path.join(dir, name));
    }
  }
}

ensureDir(tempDir);
ensureDir(adsDir);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureDir(tempDir);
    cb(null, tempDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.bin';
    cb(null, `${file.fieldname}-${Date.now()}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB per file
  fileFilter: (_req, file, cb) => {
    const allowedAudio = /\.(mp3|wav|ogg|m4a|aac)$/i;
    const allowedVideo = /\.(mp4|webm|ogg|mov|avi)$/i;
    if (file.fieldname === 'audio' && !allowedAudio.test(file.originalname)) {
      cb(new Error('Audio must be mp3, wav, ogg, m4a, or aac'));
      return;
    }
    if (file.fieldname === 'video' && !allowedVideo.test(file.originalname)) {
      cb(new Error('Video must be mp4, webm, ogg, mov, or avi'));
      return;
    }
    cb(null, true);
  },
});

export const uploadFields = upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'video', maxCount: 1 },
]);

export function getAdUploadDir(adId: string): string {
  const dir = path.join(adsDir, adId);
  ensureDir(dir);
  return dir;
}

export function saveUploadedFiles(
  adId: string,
  files: { [key: string]: Express.Multer.File[] },
  clearDirFirst = false
): { audio_url: string | null; video_url: string | null } {
  const dir = path.join(adsDir, adId);
  if (clearDirFirst && fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true });
  }
  ensureDir(dir);
  let audio_url: string | null = null;
  let video_url: string | null = null;

  if (files.audio?.[0]) {
    removeFilesInDir(dir, 'audio');
    const f = files.audio[0];
    const ext = path.extname(f.originalname) || '.mp3';
    const dest = path.join(dir, `audio${ext}`);
    fs.renameSync(f.path, dest);
    audio_url = `/api/uploads/ads/${adId}/audio${ext}`;
  }
  if (files.video?.[0]) {
    removeFilesInDir(dir, 'video');
    const f = files.video[0];
    const ext = path.extname(f.originalname) || '.mp4';
    const dest = path.join(dir, `video${ext}`);
    fs.renameSync(f.path, dest);
    video_url = `/api/uploads/ads/${adId}/video${ext}`;
  }

  return { audio_url, video_url };
}

export function deleteAdUploads(adId: string): void {
  const dir = path.join(adsDir, adId);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true });
  }
}

export const UPLOADS_PATH = path.join(process.cwd(), 'uploads');
