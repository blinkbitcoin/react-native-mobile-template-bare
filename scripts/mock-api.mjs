// The mock API the E2E suite talks to: GET /greeting answers a fixed message.
//
//   node scripts/mock-api.mjs        (pnpm dev:api)
//
// It listens on WORKFLOWS_MOCK_API_PORT, which shared-workflows' E2E jobs set
// (and move on a self-hosted Mac running several jobs at once), or 8082, the
// port the app falls back to. Exits 1 when that port is taken and 2 when the
// variable is not a port; otherwise it serves until it is stopped.
import http from 'node:http';

const DEFAULT_PORT = 8082;
const GREETING = JSON.stringify({ message: 'Hello from the mock API' });

/** The server: GET /greeting answers the greeting, any other request 404. */
export function createServer() {
  return http.createServer((request, response) => {
    if (request.method === 'GET' && request.url === '/greeting') {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(GREETING);
      return;
    }
    response.writeHead(404).end();
  });
}

/** The port from `env`, 8082 when unset or empty, or null when it is not a port. */
export function portFrom(env) {
  const value = env.WORKFLOWS_MOCK_API_PORT;
  if (!value) return DEFAULT_PORT;
  const port = Number(value);
  return Number.isInteger(port) && port >= 0 && port <= 65535 ? port : null;
}

/**
 * Serve until the server closes, and resolve with the exit code. `io.ready`
 * receives the server once it listens, so a test can reach and close it.
 */
export function main(
  _argv,
  io = { env: process.env, stdout: process.stdout, stderr: process.stderr },
) {
  const port = portFrom(io.env);
  if (port === null) {
    io.stderr.write(
      `mock API: WORKFLOWS_MOCK_API_PORT is not a port: ${io.env.WORKFLOWS_MOCK_API_PORT}\n`,
    );
    return Promise.resolve(2);
  }
  return new Promise((resolve) => {
    const server = createServer();
    server.once('error', (error) => {
      io.stderr.write(`mock API: could not listen on port ${port}: ${error.message}\n`);
      resolve(1);
    });
    server.once('close', () => resolve(0));
    server.listen(port, () => {
      io.stdout.write(`mock API listening on ${server.address().port}\n`);
      io.ready?.(server);
    });
  });
}

if (import.meta.main) {
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
