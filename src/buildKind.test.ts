import { buildKind } from './buildKind';

describe('buildKind', () => {
  it('names a development build, which E2E on a bare app runs', () => {
    expect(buildKind(true)).toBe('Development build');
  });

  it('names a release build', () => {
    expect(buildKind(false)).toBe('Release build');
  });
});
