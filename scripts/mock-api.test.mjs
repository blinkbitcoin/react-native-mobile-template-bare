import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createServer as createPlainServer } from 'node:net';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer, main, portFrom } from './mock-api.mjs';

const script = fileURLToPath(new URL('./mock-api.mjs', import.meta.url));

/** An io that records what main writes, and hands over the server it starts. */
function recorder(env) {
  const io = { env, out: '', err: '', server: null };
  io.stdout = { write: (text) => (io.out += text) };
  io.stderr = { write: (text) => (io.err += text) };
  io.ready = (server) => (io.server = server);
  return io;
}

async function listening(server) {
  await new Promise((resolve) => server.listen(0, resolve));
  return `http://localhost:${server.address().port}`;
}

describe('createServer', () => {
  it('answers GET /greeting with the greeting as JSON', async (t) => {
    const server = createServer();
    t.after(() => server.close());
    const response = await fetch(`${await listening(server)}/greeting`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'application/json');
    assert.deepEqual(await response.json(), { message: 'Hello from the mock API' });
  });

  it('answers any other path with 404', async (t) => {
    const server = createServer();
    t.after(() => server.close());
    const response = await fetch(`${await listening(server)}/nothing`);
    assert.equal(response.status, 404);
  });
});

describe('portFrom', () => {
  it('takes WORKFLOWS_MOCK_API_PORT', () =>
    assert.equal(portFrom({ WORKFLOWS_MOCK_API_PORT: '9182' }), 9182));
  it('defaults to 8082 without it', () => assert.equal(portFrom({}), 8082));
  it('defaults to 8082 when it is empty', () =>
    assert.equal(portFrom({ WORKFLOWS_MOCK_API_PORT: '' }), 8082));
  it('takes 0, for a port the system picks', () =>
    assert.equal(portFrom({ WORKFLOWS_MOCK_API_PORT: '0' }), 0));
  it('refuses a value that is not a number', () =>
    assert.equal(portFrom({ WORKFLOWS_MOCK_API_PORT: 'abc' }), null));
  it('refuses a number past the last port', () =>
    assert.equal(portFrom({ WORKFLOWS_MOCK_API_PORT: '70000' }), null));
});

describe('main', () => {
  it('serves on the port it is given, says so, and exits 0 once closed', async () => {
    const io = recorder({ WORKFLOWS_MOCK_API_PORT: '0' });
    const exit = main([], io);
    while (io.server === null) await new Promise((resolve) => setImmediate(resolve));
    const { port } = io.server.address();
    assert.equal(io.out, `mock API listening on ${port}\n`);
    assert.equal((await fetch(`http://localhost:${port}/greeting`)).status, 200);
    io.server.close();
    assert.equal(await exit, 0);
  });

  it('exits 1 naming the port when it is already taken', async (t) => {
    const taken = createPlainServer();
    t.after(() => taken.close());
    await new Promise((resolve) => taken.listen(0, resolve));
    const { port } = taken.address();
    const io = recorder({ WORKFLOWS_MOCK_API_PORT: String(port) });
    assert.equal(await main([], io), 1);
    assert.match(io.err, new RegExp(`^mock API: could not listen on port ${port}: .*EADDRINUSE`));
  });

  it('exits 2 without listening when the port is not a port', async () => {
    const io = recorder({ WORKFLOWS_MOCK_API_PORT: 'abc' });
    assert.equal(await main([], io), 2);
    assert.equal(io.err, 'mock API: WORKFLOWS_MOCK_API_PORT is not a port: abc\n');
    assert.equal(io.server, null);
  });

  it('runs as a program, with the exit code main returns', () => {
    const run = spawnSync(process.execPath, [script], {
      env: { ...process.env, WORKFLOWS_MOCK_API_PORT: 'abc' },
      encoding: 'utf8',
    });
    assert.equal(run.status, 2);
    assert.equal(run.stderr, 'mock API: WORKFLOWS_MOCK_API_PORT is not a port: abc\n');
  });
});
