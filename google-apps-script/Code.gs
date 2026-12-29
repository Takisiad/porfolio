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
      inlineImages: { brand: emailLogo() },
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
      inlineImages: { brand: emailLogo() },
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
    '<td width="38" valign="middle"><img src="cid:brand" width="36" height="30" alt="T/" style="display:block;border:0;width:36px;height:30px;"></td>',
    '<td valign="middle" style="padding-left:3px;font-family:Arial,Helvetica,sans-serif;font-size:23px;font-weight:700;letter-spacing:-0.7px;color:#f3f0e8;">ENGINEER</td>',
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

// Embedded PNG rendered from public/brand/wordmark-inverse.svg for email clients.
function emailLogo() {
  const png = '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';
  return Utilities.newBlob(Utilities.base64Decode(png), 'image/png', 't-engineer-mark.png');
}

function jsonResponse(state, acknowledged) {
  return ContentService.createTextOutput(JSON.stringify({ state: state, acknowledged: acknowledged }))
    .setMimeType(ContentService.MimeType.JSON);
}
