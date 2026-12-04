/// <reference lib="webworker" />
import { createSession, type SessionRequest } from './session';

const session = createSession();

self.onmessage = async (e: MessageEvent<{ id: number; req: SessionRequest }>) => {
  self.postMessage({ id: e.data.id, reply: await session.handle(e.data.req) });
};
