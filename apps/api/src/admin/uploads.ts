import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';

export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

/**
 * Re-encodes an uploaded image as WebP (max 800 × 800, EXIF rotation applied, metadata
 * stripped) and saves it under a random name. Anything sharp can't read is rejected, whatever
 * the file claims to be.
 */
export async function saveImage(uploadDir: string, buffer: Buffer): Promise<string> {
  let output: Buffer;
  try {
    output = await sharp(buffer, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new BadRequestException('That file is not an image we can use (try JPG, PNG or WebP).');
  }
  const dir = resolve(uploadDir);
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.webp`;
  await writeFile(join(dir, name), output);
  return `/uploads/${name}`;
}

/** Deletes a file we uploaded earlier; ignores anything else or a missing file. */
export async function removeImage(uploadDir: string, url: string | null | undefined) {
  if (!url?.startsWith('/uploads/')) return;
  await unlink(join(resolve(uploadDir), basename(url))).catch(() => undefined);
}
