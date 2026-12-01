import type { Response } from 'restify';

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
  timestamp: string;
}

export function buildSuccessResponse<T>(data: T, message = 'Success'): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
}

export function buildErrorResponse(message: string, data: unknown = null): ApiResponse<unknown> {
  return {
    success: false,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200,
): ApiResponse<T> {
  const payload = buildSuccessResponse(data, message);
  res.send(statusCode, payload);
  return payload;
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  data: unknown = null,
): ApiResponse<unknown> {
  const payload = buildErrorResponse(message, data);
  res.send(statusCode, payload);
  return payload;
}
