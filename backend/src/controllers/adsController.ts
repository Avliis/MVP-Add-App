import { Request, Response } from 'express';
import { Ad } from '../models/Ad';
import { AdService } from '../services/AdService';
import { saveUploadedFiles } from '../config/upload';
import { validateMediaTypes } from '../services/mediaValidator';
import type { CreateAdInput, UpdateAdInput } from '../types/ad';

const adService = new AdService();

function isClientError(err: unknown): err is Error & { statusCode?: number } {
  return err instanceof Error && typeof (err as Error & { statusCode?: number }).statusCode === 'number';
}

function countMediaFromRequest(
  body: { text_content?: string | null },
  files?: { audio?: Express.Multer.File[]; video?: Express.Multer.File[] }
): number {
  let n = 0;
  if (body.text_content != null && String(body.text_content).trim() !== '') n++;
  if (files?.audio?.[0]) n++;
  if (files?.video?.[0]) n++;
  return n;
}

export async function index(_req: Request, res: Response): Promise<void> {
  try {
    const ads = await adService.findAll();
    res.json(ads.map(toJson));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to list ads' });
  }
}

export async function show(req: Request, res: Response): Promise<void> {
  try {
    const ad = await adService.findById(req.params.id);
    if (!ad) {
      res.status(404).json({ error: 'Ad not found' });
      return;
    }
    res.json(toJson(ad));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get ad' });
  }
}

export async function create(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as { name?: string; text_content?: string };
    const files = req.files as { audio?: Express.Multer.File[]; video?: Express.Multer.File[] } | undefined;
    const text = body.text_content?.trim() || null;
    const name = body.name?.trim();
    if (!name) {
      res.status(400).json({ error: 'name is required' });
      return;
    }
    const mediaCount = countMediaFromRequest({ text_content: text }, files);
    if (mediaCount > 2) {
      res.status(400).json({
        error: 'An ad may contain at most two media types (text, audio, video).',
      });
      return;
    }
    const ad = await adService.create({
      name,
      text_content: text,
      audio_url: null,
      video_url: null,
    });
    if (files && (files.audio?.[0] || files.video?.[0])) {
      const { audio_url, video_url } = saveUploadedFiles(ad.id, files);
      await adService.update(ad.id, { audio_url, video_url });
      const updated = await adService.findById(ad.id);
      res.status(201).json(toJson(updated!));
      return;
    }
    res.status(201).json(toJson(ad));
  } catch (err) {
    if (isClientError(err) && err.statusCode === 400) {
      res.status(400).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to create ad' });
  }
}

export async function update(req: Request, res: Response): Promise<void> {
  try {
    const ad = await adService.findById(req.params.id);
    if (!ad) {
      res.status(404).json({ error: 'Ad not found' });
      return;
    }
    const body = req.body as { name?: string; text_content?: string };
    const files = req.files as { audio?: Express.Multer.File[]; video?: Express.Multer.File[] } | undefined;
    const text = body.text_content !== undefined ? (body.text_content?.trim() || null) : ad.text_content;
    const hasAudio = !!files?.audio?.[0] || !!ad.audio_url;
    const hasVideo = !!files?.video?.[0] || !!ad.video_url;
    let mediaCount = (text ? 1 : 0) + (hasAudio ? 1 : 0) + (hasVideo ? 1 : 0);
    if (mediaCount > 2) {
      res.status(400).json({
        error: 'An ad may contain at most two media types (text, audio, video).',
      });
      return;
    }
    const updatePayload: UpdateAdInput = {
      ...(body.name !== undefined && { name: body.name.trim() }),
      text_content: text,
    };
    if (files && (files.audio?.[0] || files.video?.[0])) {
      const urls = saveUploadedFiles(ad.id, files);
      if (urls.audio_url !== null) updatePayload.audio_url = urls.audio_url;
      if (urls.video_url !== null) updatePayload.video_url = urls.video_url;
    }
    const updated = await adService.update(ad.id, updatePayload);
    res.json(toJson(updated!));
  } catch (err) {
    if (isClientError(err) && err.statusCode === 400) {
      res.status(400).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to update ad' });
  }
}

export async function destroy(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await adService.delete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Ad not found' });
      return;
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete ad' });
  }
}

function toJson(ad: Ad): object {
  return {
    id: ad.id,
    name: ad.name,
    text_content: ad.text_content,
    audio_url: ad.audio_url,
    video_url: ad.video_url,
    created_at: ad.created_at,
    updated_at: ad.updated_at,
  };
}
