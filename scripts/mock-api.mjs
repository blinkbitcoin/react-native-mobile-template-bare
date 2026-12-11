// The mock API the E2E suite talks to: GET /greeting answers a fixed message.
//
//   node scripts/mock-api.mjs        (pnpm dev:api)
//
// It listens on MOCK_API_PORT, which shared-workflows' mock-api-start.sh gives
// the command it starts, else WORKFLOWS_MOCK_API_PORT, the same port under the
// runner's own name (moved on a self-hosted Mac running several jobs at once),
// else 8082, the port the app falls back to. Exits 1 when that port is taken
// and 2 when the variable is not a port; otherwise it serves until stopped.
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

const PORT_VARIABLES = ['MOCK_API_PORT', 'WORKFLOWS_MOCK_API_PORT'];

/**
 * The port, as `{ variable, port }`: from the first of PORT_VARIABLES that is
 * set and not empty, port null when its value is not the digits of a port;
 * 8082 (variable null) when neither is.
 */
export function portFrom(env) {
  const variable = PORT_VARIABLES.find((name) => env[name]);
  if (variable === undefined) return { variable: null, port: DEFAULT_PORT };
  const value = env[variable];
  return {
    variable,
    port: /^\d{1,5}$/.test(value) && Number(value) <= 65535 ? Number(value) : null,
  };
}

/**
 * Serve until the server closes, and resolve with the exit code. `io.ready`
 * receives the server once it listens, so a test can reach and close it.
 */
export function main(
  _argv,
  io = { env: process.env, stdout: process.stdout, stderr: process.stderr },
) {
  const { variable, port } = portFrom(io.env);
  if (port === null) {
    io.stderr.write(`mock API: ${variable} is not a port: ${io.env[variable]}\n`);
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
