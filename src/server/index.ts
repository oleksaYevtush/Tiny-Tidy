import { createServer, getServerPort } from '@devvit/web/server';
import { getRequestListener } from '@hono/node-server';
import { createServerApp } from './app';

const app = createServerApp();
const port = getServerPort();

const server = createServer(getRequestListener(app.fetch));

server.listen(port, () => {
  console.log(`Devvit server listening on port ${port}`);
});
