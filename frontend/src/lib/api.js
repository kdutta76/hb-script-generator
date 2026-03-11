import { supabase } from './supabase.js';

const BASE = import.meta.env.VITE_API_URL || '';

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
  };
}

export async function getProfile() {
  const res = await fetch(`${BASE}/api/user/profile`, { headers: await authHeaders() });
  if (!res.ok) throw new Error('Failed to load profile');
  return res.json();
}

export async function saveApiKey(apiKey) {
  const res = await fetch(`${BASE}/api/user/api-key`, {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify({ apiKey }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save key');
  return data;
}

export async function generateScript(payload) {
  const res = await fetch(`${BASE}/api/generate`, {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Generation failed');
    err.code = data.error;
    err.data = data;
    throw err;
  }
  return data;
}

export async function getHistory() {
  const res = await fetch(`${BASE}/api/generate/history`, { headers: await authHeaders() });
  if (!res.ok) throw new Error('Failed to load history');
  return res.json();
}

export async function createCheckout() {
  const res = await fetch(`${BASE}/api/billing/checkout`, {
    method: 'POST',
    headers: await authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create checkout');
  return data;
}

export async function verifyPayment(sessionId) {
  const res = await fetch(`${BASE}/api/billing/verify/${sessionId}`, { headers: await authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Verification failed');
  return data;
}
