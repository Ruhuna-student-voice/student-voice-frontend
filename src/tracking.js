import { BASE } from './api';

export async function track(path, body, method = body ? 'POST' : 'GET') {
  const token = sessionStorage.getItem('sv_tracking');
  const form = body instanceof FormData;
  const res = await fetch(BASE + '/tracking/' + path, {
    method,
    headers: {
      Accept: 'application/json',
      ...(token && { Authorization: 'Bearer ' + token }),
      ...(body && !form && { 'Content-Type': 'application/json' }),
    },
    body: form ? body : JSON.stringify(body),
    cache: 'no-store',
  });
  if (res.status === 204) return;
  const result = await res.json().catch(() => null);
  if (!res.ok || !result) {
    throw new Error(res.status === 401 ? 'Please verify your email again.' :
      result?.message || 'Could not reach the tracking service.');
  }
  return result;
}
