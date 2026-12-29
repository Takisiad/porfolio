// Paste this file into the existing Google Apps Script project and update its deployment.
function doPost(event) {
  const fields = (event && event.parameter) || {};
  const name = String(fields.name || '').trim();
  const email = String(fields.email || '').trim();
  const message = String(fields.message || '').trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const owner = 'takieddinesiad25@gmail.com';

  if (!name || name.length > 100 || email.length > 254 || !emailPattern.test(email) || !message || message.length > 5000) {
    return jsonResponse('invalid');
  }

  try {
    const details = [
      emailDetail('Name', escapeHtml(name)),
      emailDetail('Email', escapeHtml(email)),
      emailDetail('Message', escapeHtml(message).replace(/\r\n|\r|\n/g, '<br>'))
    ].join('');
    MailApp.sendEmail({
      to: owner,
      subject: 'T/ENGINEER — Portfolio enquiry',
      body: 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message,
      htmlBody: emailLayout('CONTACT / ENQUIRY', 'New portfolio enquiry.', details),
      replyTo: email,
      name: 'T/ENGINEER'
    });
  } catch (error) {
    return jsonResponse('error');
  }

  // The enquiry has been sent. An acknowledgement failure must not trigger a duplicate.
  try {
    const greeting = '<p style="margin:0 0 16px;font-size:17px;line-height:26px;color:#171717;">Hi ' + escapeHtml(name) + ',</p>';
    const content = greeting + [
      '<p style="margin:0 0 16px;font-size:16px;line-height:25px;color:#393834;">Thank you for getting in touch. I’ve received your message and will review it.</p>',
      '<p style="margin:0 0 24px;font-size:16px;line-height:25px;color:#393834;">I’ll get back to you as soon as I can.</p>',
      '<p style="margin:0;font-size:15px;line-height:23px;color:#171717;">Best regards,<br><strong>Siad Taki Eddine</strong></p>'
    ].join('');
    MailApp.sendEmail({
      to: email,
      subject: 'T/ENGINEER — Message received',
      body: 'Hi ' + name + ',\n\nThank you for getting in touch. I’ve received your message and will review it. I’ll get back to you as soon as I can.\n\nBest regards,\nSiad Taki Eddine\nT/ENGINEER',
      htmlBody: emailLayout('CONTACT / CONFIRMATION', 'Message received.', content),
      replyTo: owner,
      name: 'T/ENGINEER'
    });
    return jsonResponse('sent', true);
  } catch (error) {
    return jsonResponse('sent', false);
  }
}

function emailLayout(label, title, content) {
  return [
    '<!doctype html><html><head><meta charset="UTF-8"></head><body style="margin:0;padding:0;background-color:#e9e6df;font-family:Arial,Helvetica,sans-serif;">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#e9e6df;"><tr><td align="center" style="padding:28px 12px;">',
    '<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;border-collapse:collapse;background-color:#f8f5ee;">',
    '<tr><td style="padding:20px 28px;background-color:#171717;border-bottom:4px solid #e85b27;">',
    '<table role="presentation" cellspacing="0" cellpadding="0" style="border-collapse:collapse;"><tr>',
    '<td valign="middle" style="font-family:Arial,Helvetica,sans-serif;font-size:23px;font-weight:700;letter-spacing:-0.7px;color:#f3f0e8;">T<span style="color:#e85b27;">/</span>ENGINEER</td>',
    '</tr></table></td></tr>',
    '<tr><td style="padding:32px 28px 30px;background-color:#f8f5ee;">',
    '<p style="margin:0 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;font-weight:700;letter-spacing:1.3px;color:#a63a13;">' + label + '</p>',
    '<h1 style="margin:0 0 22px;font-family:Arial,Helvetica,sans-serif;font-size:32px;line-height:37px;letter-spacing:-1.2px;color:#171717;">' + title + '</h1>',
    content,
    '</td></tr>',
    '<tr><td style="padding:18px 28px;border-top:1px solid #d2cec4;background-color:#f3f0e8;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:19px;color:#504e48;">',
    '<a href="https://t-engineer-portfolio.pages.dev/" style="color:#171717;text-decoration:underline;font-weight:700;">T/ENGINEER portfolio</a>',
    '<br>THINK. ENGINEER. BUILD.',
    '</td></tr></table></td></tr></table></body></html>'
  ].join('');
}

function emailDetail(label, value) {
  return [
    '<p style="margin:0 0 5px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;font-weight:700;letter-spacing:1px;color:#a63a13;">' + label.toUpperCase() + '</p>',
    '<p style="margin:0 0 18px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;color:#171717;word-break:break-word;">' + value + '</p>'
  ].join('');
}

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, function (character) { return entities[character]; });
}

function jsonResponse(state, acknowledged) {
  return ContentService.createTextOutput(JSON.stringify({ state: state, acknowledged: acknowledged }))
    .setMimeType(ContentService.MimeType.JSON);
}
