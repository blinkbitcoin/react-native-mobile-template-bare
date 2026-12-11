const path = require('node:path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

// The checkouts below are not this app's code: shared-workflows in CI, and the
// worktrees Claude Code makes. Anchored to this directory, so a checkout that
// is itself under .claude/worktrees/ does not block its own files.
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const notThisApp = ['.workflows', path.join('.claude', 'worktrees')].map(
  (directory) => new RegExp(`^${escapeRegExp(path.join(__dirname, directory))}[/\\\\].*`),
);

/** @type {import('@react-native/metro-config').MetroConfig} */
const config = { resolver: { blockList: notThisApp } };

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
