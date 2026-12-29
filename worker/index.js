const defaultAppsScriptUrl = 'https://script.google.com/macros/s/AKfycbzA4hFmc8A3Atdb0Gg3Dzx6Z9kaa5OYHRb70MvOyt-NQTrcHF3S8Q8PrwLiQYfYzLF2wA/exec';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function respond(request, status, state) {
  if (request.headers.get('Accept')?.includes('application/json')) {
    return Response.json({ state }, { status });
  }
  const page = new URL('/', request.url);
  page.searchParams.set('contact', state);
  page.hash = 'contact';
  return Response.redirect(page.toString(), 303);
}

async function contact(request, env) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  }
  let form;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, 'invalid');
  }
  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim();
  const message = String(form.get('message') ?? '').trim();
  if (!name || name.length > 100 || email.length > 254 || !emailPattern.test(email) || !message || message.length > 5000) {
    return respond(request, 400, 'invalid');
  }
  try {
    const response = await fetch(env.APPS_SCRIPT_URL || defaultAppsScriptUrl, {
      method: 'POST',
      body: new URLSearchParams({ name, email, message }),
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 401 || response.status === 403) return respond(request, 503, 'unavailable');
    if (!response.ok) return respond(request, 502, 'error');
    let result;
    try {
      result = await response.json();
    } catch {
      // Apps Script may return a sign-in page instead of the deployment response.
      return respond(request, 503, 'unavailable');
    }
    if (result.state === 'sent') return respond(request, 200, 'sent');
    if (result.state === 'error') return respond(request, 502, 'error');
    return respond(request, 503, 'unavailable');
  } catch {
    return respond(request, 502, 'error');
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return contact(request, env);
    if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
