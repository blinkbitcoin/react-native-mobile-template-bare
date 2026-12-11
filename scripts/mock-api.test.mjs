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
  // MOCK_API_PORT is what shared-workflows' mock-api-start.sh gives the command
  // it starts; WORKFLOWS_MOCK_API_PORT is the same port under the runner's
  // own name, for a developer starting it by hand.
  it('takes MOCK_API_PORT first', () =>
    assert.deepEqual(portFrom({ MOCK_API_PORT: '9183', WORKFLOWS_MOCK_API_PORT: '9182' }), {
      variable: 'MOCK_API_PORT',
      port: 9183,
    }));
  it('takes WORKFLOWS_MOCK_API_PORT without it', () =>
    assert.deepEqual(portFrom({ MOCK_API_PORT: '', WORKFLOWS_MOCK_API_PORT: '9182' }), {
      variable: 'WORKFLOWS_MOCK_API_PORT',
      port: 9182,
    }));
  it('defaults to 8082 without either, or with both empty', () => {
    assert.deepEqual(portFrom({}), { variable: null, port: 8082 });
    assert.deepEqual(portFrom({ MOCK_API_PORT: '', WORKFLOWS_MOCK_API_PORT: '' }), {
      variable: null,
      port: 8082,
    });
  });
  it('takes 0, for a port the system picks', () =>
    assert.equal(portFrom({ WORKFLOWS_MOCK_API_PORT: '0' }).port, 0));
  it('refuses anything but the digits of a port', () => {
    for (const value of ['abc', '70000', '0x50', ' 80 ', '1e3', '80.5', '-1']) {
      assert.deepEqual(
        portFrom({ MOCK_API_PORT: value }),
        { variable: 'MOCK_API_PORT', port: null },
        value,
      );
    }
  });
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

  it('exits 2 without listening when the port is not a port, naming the variable', async () => {
    const io = recorder({ WORKFLOWS_MOCK_API_PORT: 'abc' });
    assert.equal(await main([], io), 2);
    assert.equal(io.err, 'mock API: WORKFLOWS_MOCK_API_PORT is not a port: abc\n');
    assert.equal(io.server, null);
    const started = recorder({ MOCK_API_PORT: '0x50' });
    assert.equal(await main([], started), 2);
    assert.equal(started.err, 'mock API: MOCK_API_PORT is not a port: 0x50\n');
  });

  it('runs as a program, with the exit code main returns', () => {
    const run = spawnSync(process.execPath, [script], {
      env: { ...process.env, MOCK_API_PORT: '', WORKFLOWS_MOCK_API_PORT: 'abc' },
      encoding: 'utf8',
    });
    assert.equal(run.status, 2);
    assert.equal(run.stderr, 'mock API: WORKFLOWS_MOCK_API_PORT is not a port: abc\n');
  });
});
