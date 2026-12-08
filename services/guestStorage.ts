const base = '/api/guest';
let guestSession: Promise<void> | undefined;

const ensureSession = () => {
  guestSession ??= fetch(`${base}/session`, { method: 'POST' })
    .then(response => {
      if (response.status !== 204) throw new Error('Could not start guest session');
    })
    .catch(error => {
      guestSession = undefined;
      throw error;
    });
  return guestSession;
};

export async function guestRequest<Result>(path: string, method = 'GET', body?: unknown): Promise<Result> {
  const session = ensureSession();
  await session;
  const send = () => fetch(`${base}/${path}`, {
    method,
    ...(body === undefined ? {} : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
  });
  let response = await send();
  if (response.status === 401) {
    if (guestSession === session) guestSession = undefined;
    await ensureSession();
    response = await send();
  }
  if (!response.ok) throw new Error('Guest workspace request failed');
  return response.status === 204 ? undefined as Result : response.json();
}
