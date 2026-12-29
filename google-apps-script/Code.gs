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
    MailApp.sendEmail({
      to: owner,
      subject: 'T/ENGINEER — Portfolio enquiry',
      body: 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message,
      replyTo: email,
      name: 'T/ENGINEER'
    });
  } catch (error) {
    return jsonResponse('error');
  }

  // The enquiry has been sent. A failed acknowledgement should not ask the
  // visitor to submit it again and create a duplicate for the owner.
  try {
    MailApp.sendEmail({
      to: email,
      subject: 'T/ENGINEER — Message received',
      body: 'Hi ' + name + ',\n\nThank you for getting in touch. I’ve received your message and will review it. I’ll get back to you as soon as I can.\n\nBest regards,\nSiad Taki Eddine\nT/ENGINEER',
      replyTo: owner,
      name: 'T/ENGINEER'
    });
    return jsonResponse('sent', true);
  } catch (error) {
    return jsonResponse('sent', false);
  }
}

function jsonResponse(state, acknowledged) {
  return ContentService.createTextOutput(JSON.stringify({ state: state, acknowledged: acknowledged }))
    .setMimeType(ContentService.MimeType.JSON);
}
