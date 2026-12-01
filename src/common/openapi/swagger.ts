import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Next, Request, Response, Server } from 'restify';
import swaggerUiDist from 'swagger-ui-dist';
import { env } from '../../config/env.js';
import { NotFoundError } from '../errors.js';
import { generateOpenApiDocument } from './registry.js';

const MIME_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.html': 'text/html; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

const SAFE_ASSET_NAME = /^[a-zA-Z0-9._-]+$/;

function buildSwaggerHtml(docsPath: string, specUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Restify Template API - Swagger UI</title>
    <link rel="stylesheet" type="text/css" href="${docsPath}/assets/swagger-ui.css" />
    <link rel="stylesheet" type="text/css" href="${docsPath}/assets/index.css" />
    <link rel="icon" type="image/png" href="${docsPath}/assets/favicon-32x32.png" sizes="32x32" />
    <link rel="icon" type="image/png" href="${docsPath}/assets/favicon-16x16.png" sizes="16x16" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="${docsPath}/assets/swagger-ui-bundle.js" charset="UTF-8"></script>
    <script src="${docsPath}/assets/swagger-ui-standalone-preset.js" charset="UTF-8"></script>
    <script>
      window.onload = function () {
        window.ui = SwaggerUIBundle({
          url: '${specUrl}',
          dom_id: '#swagger-ui',
          deepLinking: true,
          persistAuthorization: true,
          presets: [
            SwaggerUIBundle.presets.apis,
            SwaggerUIStandalonePreset,
          ],
          plugins: [
            SwaggerUIBundle.plugins.DownloadUrl,
          ],
          layout: 'StandaloneLayout',
        });
      };
    </script>
  </body>
</html>`;
}

export function registerSwaggerRoutes(server: Server): void {
  const docsPath = env.SWAGGER_PATH.replace(/\/+$/, '') || '/docs';
  const specJsonPath = `${docsPath}-json`;
  const swaggerAssetRoot = path.resolve(swaggerUiDist.getAbsoluteFSPath());

  server.get(specJsonPath, (_req: Request, res: Response, next: Next): void => {
    const spec = generateOpenApiDocument();
    const payload = JSON.stringify(spec, null, 2);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload),
    });
    res.end(payload);
    next();
  });

  server.get(docsPath, (_req: Request, res: Response, next: Next): void => {
    const html = buildSwaggerHtml(docsPath, specJsonPath);
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': Buffer.byteLength(html),
    });
    res.end(html);
    next();
  });

  server.get(`${docsPath}/assets/:file`, (req: Request, res: Response, next: Next): void => {
    const params = req.params as Record<string, string | undefined>;
    const fileName = params.file ?? '';

    if (!SAFE_ASSET_NAME.test(fileName)) {
      next(new NotFoundError('Swagger asset not found'));
      return;
    }

    const filePath = path.resolve(swaggerAssetRoot, fileName);
    if (!filePath.startsWith(`${swaggerAssetRoot}${path.sep}`)) {
      next(new NotFoundError('Swagger asset not found'));
      return;
    }

    void readFile(filePath)
      .then((content) => {
        const ext = path.extname(fileName).toLowerCase();
        const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': content.byteLength,
          'Cache-Control': 'public, max-age=86400',
        });
        res.end(content);
        next();
      })
      .catch(() => {
        next(new NotFoundError(`Swagger asset "${fileName}" not found`));
      });
  });
}
