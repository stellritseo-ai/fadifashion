/**
 * Sends a form to the mail API (server/index.js). Credentials never touch the browser.
 * @param {'booking'|'contact'|'appointment'} formType
 * @param {{fields: Record<string,string>, replyTo?: string, visitorName?: string, website?: string}} payload
 */
export async function submitForm(formType, payload) {
  let res;
  try {
    res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ formType, ...payload }),
    });
  } catch {
    throw new Error('Network error. Please check your connection and try again.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* ignore */
  }

  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'Something went wrong. Please try again or call us.');
  }
  return data;
}
