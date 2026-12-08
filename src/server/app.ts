import { Hono } from 'hono';
import { createApiRouter } from './routes/api';
import { forms } from './routes/forms';
import { menu } from './routes/menu';
import { triggers } from './routes/triggers';
import type { ServerRuntime } from './runtime';

export const createServerApp = (runtime?: ServerRuntime): Hono => {
  const app = new Hono();
  const internal = new Hono();

  internal.route('/menu', menu);
  internal.route('/form', forms);
  internal.route('/triggers', triggers);

  app.route('/api', createApiRouter(runtime));
  app.route('/internal', internal);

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

  return app;
};
