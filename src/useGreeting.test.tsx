import { renderHook, waitFor } from '@testing-library/react-native';
import { useGreeting } from './useGreeting';

const respond = (status: number, body: unknown) =>
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response);

describe('useGreeting', () => {
  afterEach(() => jest.restoreAllMocks());

  it('is loading until the mock API answers, then shows its message', async () => {
    respond(200, { message: 'Hello from the mock API' });
    const { result } = await renderHook(() => useGreeting('http://localhost:8082'));
    expect(globalThis.fetch).toHaveBeenCalledWith('http://localhost:8082/greeting');
    await waitFor(() =>
      expect(result.current).toEqual({ status: 'ok', message: 'Hello from the mock API' }),
    );
  });

  it('reports an error when the request fails', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network request failed'));
    const { result } = await renderHook(() => useGreeting('http://localhost:8082'));
    await waitFor(() => expect(result.current).toEqual({ status: 'error' }));
  });

  it('reports an error when the mock API answers with an error status', async () => {
    respond(500, {});
    const { result } = await renderHook(() => useGreeting('http://localhost:8082'));
    await waitFor(() => expect(result.current).toEqual({ status: 'error' }));
  });

  it('reports an error when the answer carries no message', async () => {
    respond(200, { greeting: 'hi' });
    const { result } = await renderHook(() => useGreeting('http://localhost:8082'));
    await waitFor(() => expect(result.current).toEqual({ status: 'error' }));
  });

  it('does not update after it is unmounted', async () => {
    let answer: (value: Response) => void = () => {};
    jest.spyOn(globalThis, 'fetch').mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { result, unmount } = await renderHook(() => useGreeting('http://localhost:8082'));
    await unmount();
    answer({ ok: true, status: 200, json: async () => ({ message: 'late' }) } as Response);
    await Promise.resolve();
    expect(result.current).toEqual({ status: 'loading' });
  });
});
