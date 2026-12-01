import 'restify';

declare module 'restify' {
  interface Request {
    requestId?: string;
  }
}
