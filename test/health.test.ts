import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { app } from '../src/app.js';

test('GET / returns welcome message', async () => {
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;

  try {
    const res = await fetch(`http://localhost:${port}/`);
    assert.equal(res.status, 200);

    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, true);
    assert.equal(body.message, 'Welcome to My API. The service is up and running.');
  } finally {
    server.close();
  }
});