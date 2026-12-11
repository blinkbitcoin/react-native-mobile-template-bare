import { useEffect, useState } from 'react';

export type Greeting =
  | { status: 'loading' }
  | { status: 'ok'; message: string }
  | { status: 'error' };

async function fetchGreeting(url: string): Promise<string> {
  const response = await fetch(`${url}/greeting`);
  if (!response.ok) throw new Error(`the mock API answered ${response.status}`);
  const body: { message?: unknown } = await response.json();
  if (typeof body.message !== 'string') throw new Error('the mock API sent no message');
  return body.message;
}

/** The greeting the mock API at `url` sends, fetched once. */
export function useGreeting(url: string): Greeting {
  const [greeting, setGreeting] = useState<Greeting>({ status: 'loading' });
  useEffect(() => {
    let current = true;
    fetchGreeting(url).then(
      (message) => current && setGreeting({ status: 'ok', message }),
      () => current && setGreeting({ status: 'error' }),
    );
    return () => {
      current = false;
    };
  }, [url]);
  return greeting;
}
