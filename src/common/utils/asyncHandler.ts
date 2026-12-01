import type { Next, Request, RequestHandler, Response } from 'restify';

export type AsyncRequestHandler = (req: Request, res: Response) => Promise<void>;

export function asyncHandler(handler: AsyncRequestHandler): RequestHandler {
  return (req: Request, res: Response, next: Next): void => {
    void Promise.resolve()
      .then(() => handler(req, res))
      .then(
        () => {
          next();
        },
        (err: unknown) => {
          next(err instanceof Error ? err : new Error(String(err)));
        },
      );
  };
}
