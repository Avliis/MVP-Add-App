import { Request, Response, NextFunction, Router } from 'express';
import multer from 'multer';
import * as adsController from '../controllers/adsController';
import { uploadFields } from '../config/upload';

const router = Router();

function handleUploadError(err: unknown, _req: Request, res: Response, next: NextFunction): void {
  if (err instanceof multer.MulterError) {
    res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 100 MB)' : err.message });
    return;
  }
  if (err instanceof Error) {
    res.status(400).json({ error: err.message });
    return;
  }
  next(err);
}

router.get('/', adsController.index);
router.get('/:id', adsController.show);
router.post('/', uploadFields, adsController.create);
router.put('/:id', uploadFields, adsController.update);
router.delete('/:id', adsController.destroy);
router.use(handleUploadError);

export default router;
