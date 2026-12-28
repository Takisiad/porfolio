// Paste this file into the existing Google Apps Script project and update its deployment.
function doPost(event) {
  const fields = (event && event.parameter) || {};
  const name = String(fields.name || '').trim();
  const email = String(fields.email || '').trim();
  const message = String(fields.message || '').trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || name.length > 100 || email.length > 254 || !emailPattern.test(email) || !message || message.length > 5000) {
    return jsonResponse('invalid');
  }

  try {
    MailApp.sendEmail({
      to: 'takieddinesiad25@gmail.com',
      subject: 'T/ENGINEER — Portfolio enquiry',
      body: 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message,
      replyTo: email,
      name: 'T/ENGINEER'
    });
    return jsonResponse('sent');
  } catch (error) {
    return jsonResponse('error');
  }
}

function jsonResponse(state) {
  return ContentService.createTextOutput(JSON.stringify({ state: state }))
    .setMimeType(ContentService.MimeType.JSON);
}
