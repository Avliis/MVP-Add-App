import { deleteAdUploads } from '../config/upload';
import { Ad } from '../models/Ad';
import { validateMediaTypes } from './mediaValidator';
import type { CreateAdInput, UpdateAdInput } from '../types/ad';

export class AdService {
  async findAll(): Promise<Ad[]> {
    return Ad.findAll({ order: [['created_at', 'DESC']] });
  }

  async findById(id: string): Promise<Ad | null> {
    return Ad.findByPk(id);
  }

  async create(input: CreateAdInput): Promise<Ad> {
    const validation = validateMediaTypes(input);
    if (!validation.valid) {
      const err = new Error(validation.message);
      (err as Error & { statusCode?: number }).statusCode = 400;
      throw err;
    }
    const name = input.name?.trim();
    if (!name) {
      const err = new Error('name is required');
      (err as Error & { statusCode?: number }).statusCode = 400;
      throw err;
    }
    return Ad.create({
      name,
      text_content: input.text_content ?? null,
      audio_url: input.audio_url ?? null,
      video_url: input.video_url ?? null,
    });
  }

  async update(id: string, input: UpdateAdInput): Promise<Ad | null> {
    const ad = await Ad.findByPk(id);
    if (!ad) return null;

    const merged = {
      text_content: input.text_content !== undefined ? input.text_content : ad.text_content,
      audio_url: input.audio_url !== undefined ? input.audio_url : ad.audio_url,
      video_url: input.video_url !== undefined ? input.video_url : ad.video_url,
    };
    const validation = validateMediaTypes(merged);
    if (!validation.valid) {
      const err = new Error(validation.message);
      (err as Error & { statusCode?: number }).statusCode = 400;
      throw err;
    }

    await ad.update({
      ...(input.name !== undefined && { name: input.name.trim() }),
      text_content: merged.text_content,
      audio_url: merged.audio_url,
      video_url: merged.video_url,
    });
    return ad.reload();
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await Ad.destroy({ where: { id } });
    if (deleted > 0) {
      deleteAdUploads(id);
    }
    return deleted > 0;
  }
}
