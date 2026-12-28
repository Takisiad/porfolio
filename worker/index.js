const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function respond(request, status, result) {
  if (request.headers.get('Accept')?.includes('application/json')) {
    return Response.json(result, { status });
  }
  const page = new URL('/', request.url);
  page.searchParams.set('contact', result.state === 'sent' || result.state === 'partial' ? result.state : 'error');
  page.hash = 'contact';
  return Response.redirect(page.toString(), 303);
}

async function sendEmail(env, message) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + env.RESEND_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: env.CONTACT_FROM, ...message }),
  });
  if (!response.ok) throw new Error('Email delivery request failed');
}

async function contact(request, env) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  }
  if (!env.RESEND_API_KEY || !env.CONTACT_FROM || !env.CONTACT_TO || env.CONTACT_FROM.includes('your-domain.example')) {
    return respond(request, 503, { state: 'unavailable' });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, { state: 'invalid' });
  }

  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim();
  const message = String(form.get('message') ?? '').trim();
  if (!name || name.length > 100 || email.length > 254 || !emailPattern.test(email) || !message || message.length > 5000) {
    return respond(request, 400, { state: 'invalid' });
  }

  try {
    await sendEmail(env, {
      to: env.CONTACT_TO,
      reply_to: email,
      subject: 'Portfolio enquiry',
      text: 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message,
    });
  } catch {
    return respond(request, 502, { state: 'error' });
  }

  try {
    await sendEmail(env, {
      to: email,
      reply_to: env.CONTACT_TO,
      subject: 'Your message to T/ENGINEER',
      text: 'Thank you for contacting T/ENGINEER. Your message has been received. You can reply to this email to continue the conversation.',
    });
  } catch {
    return respond(request, 202, { state: 'partial' });
  }

  return respond(request, 200, { state: 'sent' });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return contact(request, env);
    if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
