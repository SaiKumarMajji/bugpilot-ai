import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../middleware/validate.js';
import { routeLabel } from '../middleware/request-context.js';

/** Cached state only; health requests never connect or probe any dependency. */
export function createApiRouter(isReady: () => boolean = () => false): Router {
  const router = Router();
  const schema = z.object({ body: z.undefined(), params: z.strictObject({}), query: z.strictObject({}), headers: z.unknown() });
  router.get('/health/live', routeLabel('GET:/health/live'), validateRequest(schema, (_input, _request, response) => {
    response.status(200).json({ status: 'live' });
  }));
  router.get('/health/ready', routeLabel('GET:/health/ready'), validateRequest(schema, (_input, _request, response) => {
    const ready = isReady();
    response.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not_ready' });
  }));
  return router;
}
