import { Types } from 'mongoose';
import { z } from 'zod';
import { AppError } from './app-error.js';

export const resourceIdSchema = z.string().regex(/^[0-9a-f]{24}$/);
/** Validation is not authorization. Always scope future lookups to actor and parent. */
export function parseObjectId(input: unknown): Types.ObjectId {
  const result = resourceIdSchema.safeParse(input);
  if (!result.success) throw new AppError('VALIDATION_ERROR');
  return new Types.ObjectId(result.data);
}
