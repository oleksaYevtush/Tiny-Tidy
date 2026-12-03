import { createServer as createHttpServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Hono } from 'hono';
import { getRequestListener } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import type { ViteDevServer } from 'vite';
import { api } from './routes/api';
import { forms } from './routes/forms';
import { menu } from './routes/menu';
import { triggers } from './routes/triggers';

const app = new Hono();
const internal = new Hono();

internal.route('/menu', menu);
internal.route('/form', forms);
internal.route('/triggers', triggers);

app.route('/api', api);
app.route('/internal', internal);

const isProd = process.env.NODE_ENV === 'production';
const clientDistDir = path.resolve(process.cwd(), 'dist/client');

if (isProd) {
  const serveHtml = async (filename: string) => {
    return await readFile(path.join(clientDistDir, filename), 'utf-8');
  };

  app.get('/', async (c) => c.html(await serveHtml('splash.html')));
  app.get('/game', async (c) => c.html(await serveHtml('game.html')));
  app.get('/game.html', async (c) => c.html(await serveHtml('game.html')));
  app.get('/splash.html', async (c) => c.html(await serveHtml('splash.html')));
  app.use('/*', serveStatic({ root: './dist/client' }));
}

app.notFound((c) => {
  if (c.req.path.startsWith('/api/') || c.req.path.startsWith('/internal/')) {
    return c.json(
      {
        status: 'error',
        message: 'Endpoint not found',
      },
      404
    );
  }
  return c.text('Not found', 404);
});

const honoListener = getRequestListener(app.fetch);

const vitePromise: Promise<ViteDevServer | null> = isProd
  ? Promise.resolve(null)
  : import('vite').then(({ createServer }) =>
      createServer({
        server: {
          middlewareMode: true,
          hmr: false,
        },
        appType: 'mpa',
      })
    );

const port = Number(process.env.PORT) || 3000;

const server = createHttpServer((req, res) => {
  const url = req.url ?? '/';

  if (isProd || url.startsWith('/api') || url.startsWith('/internal')) {
    void honoListener(req, res);
    return;
  }

  void vitePromise
    .then((vite) => {
      if (!vite) {
        void honoListener(req, res);
        return;
      }

      const [pathname, query] = url.split('?');
      if (pathname === '/') {
        req.url = query ? `/splash.html?${query}` : '/splash.html';
      } else if (pathname === '/game') {
        req.url = query ? `/game.html?${query}` : '/game.html';
      }

      vite.middlewares(req, res, () => {
        res.statusCode = 404;
        res.end('Not found');
      });
    })
    .catch((err: unknown) => {
      console.error('Dev server error:', err);
      res.statusCode = 500;
      res.end('Internal server error');
    });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${port}`);
});
