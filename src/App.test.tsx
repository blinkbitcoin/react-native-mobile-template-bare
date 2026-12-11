import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
import App from './App';

type UrlListener = (event: { url: string }) => void;

let initialUrl: string | null;
let urlListener: UrlListener | undefined;
let removeListener: jest.Mock;

const respond = (body: unknown, ok = true) =>
  jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue({ ok, status: ok ? 200 : 500, json: async () => body } as Response);

beforeEach(() => {
  initialUrl = null;
  urlListener = undefined;
  removeListener = jest.fn();
  jest.spyOn(Linking, 'getInitialURL').mockImplementation(async () => initialUrl);
  jest.spyOn(Linking, 'addEventListener').mockImplementation(((
    _type: string,
    listener: UrlListener,
  ) => {
    urlListener = listener;
    return { remove: removeListener };
  }) as typeof Linking.addEventListener);
  respond({ message: 'Hello from the mock API' });
});

afterEach(() => jest.restoreAllMocks());

describe('App', () => {
  it('starts on the home screen and says it is a development build', async () => {
    await render(<App />);
    expect(await screen.findByTestId('home-screen')).toBeOnTheScreen();
    expect(screen.getByTestId('build-kind')).toHaveTextContent('Development build');
  });

  it('shows the greeting the mock API sends', async () => {
    await render(<App />);
    expect(await screen.findByText('Hello from the mock API')).toBeOnTheScreen();
  });

  // Linking.getInitialURL rejects on Android when the launching intent cannot
  // be read: the app stays on home and a later link still opens. Left
  // unhandled, Jest fails the test on the rejection itself.
  it('stays on home when the initial URL cannot be read, and still follows a later link', async () => {
    jest.spyOn(Linking, 'getInitialURL').mockRejectedValue(new Error('no intent'));
    await render(<App />);
    expect(await screen.findByTestId('home-screen')).toBeOnTheScreen();
    await act(async () => {});
    await act(async () => urlListener?.({ url: 'rnmtbare://details' }));
    expect(screen.getByTestId('details-screen')).toBeOnTheScreen();
  });

  it('says so when the mock API is unavailable', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network request failed'));
    await render(<App />);
    expect(await screen.findByText('Mock API unavailable')).toBeOnTheScreen();
  });

  it('goes to the details screen and back', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByTestId('open-details'));
    expect(screen.getByTestId('details-screen')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('back-home'));
    expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
  });

  it('opens the details screen from the link the app was started with', async () => {
    initialUrl = 'rnmtbare://details';
    await render(<App />);
    expect(await screen.findByTestId('details-screen')).toBeOnTheScreen();
  });

  it('opens the details screen from a link that arrives while it is open', async () => {
    await render(<App />);
    await screen.findByTestId('home-screen');
    await act(async () => urlListener?.({ url: 'rnmtbare://details' }));
    expect(screen.getByTestId('details-screen')).toBeOnTheScreen();
  });

  it('stays on the home screen for a link it does not know', async () => {
    await render(<App />);
    await screen.findByTestId('home-screen');
    await act(async () => urlListener?.({ url: 'rnmtbare://unknown' }));
    expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
  });

  it('stops listening for links when it is unmounted', async () => {
    const { unmount } = await render(<App />);
    await screen.findByTestId('home-screen');
    await unmount();
    expect(removeListener).toHaveBeenCalledTimes(1);
  });
});
