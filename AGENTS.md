# Agent guide

The bare React Native test app for shared-workflows' Self smoke (see
README.md): not a starting point for new apps. Keep it as small as its four
Maestro flows allow; a change here is a change to what Self smoke proves about
the bare React Native path.

This app follows the rules every app of the family follows, written once in
[shared-workflows' AGENTS.md](https://github.com/blinkbitcoin/shared-workflows/blob/main/AGENTS.md#rules-every-app-of-the-family-follows):
a sibling test per source file, 100% coverage, silent tests, `main(argv, io)`
for a script.

## Commands

`make help` lists every target, the shared ones included. This app's own:

| Target            |                                                            |
| ----------------- | ---------------------------------------------------------- |
| `make check-code` | The fast gates CI runs: types, lint, format, unused, spell |
| `make check`      | Every static gate the check workflow runs                  |
| `make ci`         | Everything CI runs except E2E                              |
