import { getRequestListener } from '@hono/node-server';
import { createServerApp } from '../src/server/app';
import { context, redis, reddit } from '../src/server/devvitMock';

const app = createServerApp({ context, redis, reddit });

export default getRequestListener(app.fetch);
