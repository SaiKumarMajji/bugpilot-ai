import type { Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { AppError, validationIssues } from '../utils/app-error.js';

/** A typed validation boundary; Express 5 query/params objects are never overwritten. */
export function validateRequest<S extends z.ZodType>(
  schema: S,
  handler: (input: z.output<S>, request: Request, response: Response) => void | Promise<void>,
): RequestHandler {
  return async (request, response) => {
    const result = await schema.safeParseAsync({
      body: request.body, params: request.params, query: request.query, headers: request.headers,
    });
    if (!result.success) throw new AppError('VALIDATION_ERROR', validationIssues(result.error));
    await handler(result.data, request, response);
  };
}
