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
};
