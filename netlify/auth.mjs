export const authConfigured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);

export function normalizeContact(input) {
  if (typeof input !== 'string') return null;
  const value = input.trim();
  if (value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { email: value.toLowerCase() };
  const phone = value.replace(/[\s()-]/g, '').replace(/^\+91/, '');
  return /^[6-9][0-9]{9}$/.test(phone) ? { phone: '+91' + phone } : null;
}

export async function authRequest(path, body, token) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;
  return fetch(new URL('/auth/v1/' + path, SUPABASE_URL), {
    method: body ? 'POST' : 'GET',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000)
  });
}

export async function verifiedContact(token, input) {
  const contact = normalizeContact(input);
  if (!authConfigured() || !contact || typeof token !== 'string' || !token || token.length > 8192) return null;
  const response = await authRequest('user', null, token);
  if (!response.ok) return null;
  const user = await response.json();
  if (contact.email) return user.email_confirmed_at && user.email?.toLowerCase() === contact.email ? contact : null;
  return user.phone_confirmed_at && '+' + user.phone?.replace(/^\+/, '') === contact.phone ? contact : null;
}
