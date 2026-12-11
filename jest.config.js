// The checkouts below are not this app's code: shared-workflows in CI, and the
// worktrees Claude Code makes. Anchored to <rootDir>, so a checkout that is
// itself under .claude/worktrees/ still finds its own tests.
const notThisApp = ['<rootDir>/\\.workflows/', '<rootDir>/\\.claude/worktrees/'];

module.exports = {
  preset: '@react-native/jest-preset',
  // The preset transforms React Native's packages at node_modules/<name>; pnpm
  // keeps them at node_modules/.pnpm/<id>/node_modules/<name>, so the .pnpm
  // segment is let through to the inner node_modules, where the same rule holds.
  transformIgnorePatterns: [
    'node_modules/(?!\\.pnpm|((jest-)?react-native|@react-native(-community)?)/)',
  ],
  testPathIgnorePatterns: ['/node_modules/', ...notThisApp],
  modulePathIgnorePatterns: notThisApp,
  coveragePathIgnorePatterns: ['/node_modules/', ...notThisApp],
  setupFiles: ['<rootDir>/jest.setup.js'],
  // Each test starts with no calls recorded on any mock, the shared ones included.
  clearMocks: true,
  // Tests are silent: console.error or console.warn during a test fails it.
  setupFilesAfterEnv: ['@blinkbitcoin/app-tooling/expo/jest/setup-console'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}'],
  // json-summary feeds check-coverage-empty, which fails a file with no statements.
  coverageReporters: ['text', 'json-summary', 'lcov'],
  coverageThreshold: { global: { lines: 100, branches: 100, functions: 100, statements: 100 } },
};
