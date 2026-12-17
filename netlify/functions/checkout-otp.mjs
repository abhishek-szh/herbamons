import { authConfigured, authRequest, normalizeContact, verifiedContact } from '../auth.mjs';

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default async function handler(request) {
  if (request.method === 'GET') return json({ enabled: authConfigured() });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!authConfigured()) return json({ error: 'Checkout verification is unavailable.' }, 503);
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'Invalid origin.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'JSON required.' }, 415);

  try {
    const data = await request.json();
    const contact = normalizeContact(data?.contact);
    if (!contact) return json({ error: 'Enter an email address or an Indian mobile number.' }, 400);
    if (data.action === 'send') {
      const response = await authRequest('otp', { ...contact, create_user: true });
      if (response.ok) return json({ sent: true });
      return json({ error: 'Could not send a code. Wait a moment and try again.' }, response.status === 429 ? 429 : 502);
    }
    if (data.action === 'verify' && typeof data.code === 'string' && /^\d{6}$/.test(data.code)) {
      const response = await authRequest('verify', { ...contact, token: data.code, type: contact.email ? 'email' : 'sms' });
      if (!response.ok) return json({ error: 'The code is invalid or expired.' }, 400);
      const session = await response.json();
      return json({ token: session.access_token, contact: contact.email || contact.phone });
    }
    if (data.action === 'check') {
      const verified = await verifiedContact(data.token, data.contact);
      return verified ? json({ verified: true }) : json({ error: 'Verify your contact again to continue.' }, 401);
    }
    return json({ error: 'Invalid verification request.' }, 400);
  } catch {
    return json({ error: 'Contact verification could not complete. Please try again.' }, 502);
  }
}
