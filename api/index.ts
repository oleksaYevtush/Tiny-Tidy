import { getRequestListener } from '@hono/node-server';
import { createServerApp } from '../src/server/app';

const app = createServerApp();

export default getRequestListener(app.fetch);
