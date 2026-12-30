import type { Response } from 'express';

export type ResponseMeta = {
  requestId: string;
  resourceRevision?: string;
  parentRevision?: string;
  replayed?: boolean;
};
export type PageMeta = { nextCursor: string | null; hasMore: boolean; limit: number };
export function sendSuccess<T>(response: Response, data: T, meta: ResponseMeta, status: 200 | 201 | 202 = 200): void {
  response.status(status).json({ success: true, data, meta });
}
export function sendCollection<T>(response: Response, items: readonly T[], meta: ResponseMeta, page: PageMeta): void {
  response.status(200).json({ success: true, data: { items }, meta: { ...meta, page } });
}
export function sendNoContent(response: Response): void {
  response.status(204).end();
}
