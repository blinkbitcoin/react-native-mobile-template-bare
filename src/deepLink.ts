export type Screen = 'home' | 'details';

const SCREENS: Record<string, Screen> = {
  'rnmtbare://': 'home',
  'rnmtbare://details': 'details',
};

/** The screen a deep link opens, or null for a link this app does not know. */
export function screenFor(url: string | null): Screen | null {
  return (url !== null && SCREENS[url]) || null;
}
