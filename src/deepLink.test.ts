import { screenFor } from './deepLink';

describe('screenFor', () => {
  it('opens the details screen for rnmtbare://details', () => {
    expect(screenFor('rnmtbare://details')).toBe('details');
  });

  it('opens the home screen for the bare scheme', () => {
    expect(screenFor('rnmtbare://')).toBe('home');
  });

  it('ignores a path the app does not know', () => {
    expect(screenFor('rnmtbare://unknown')).toBeNull();
  });

  it('ignores another scheme', () => {
    expect(screenFor('https://details')).toBeNull();
  });

  it('ignores no link at all', () => {
    expect(screenFor(null)).toBeNull();
  });
});
