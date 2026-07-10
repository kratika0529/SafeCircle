const twilio = require('twilio');

let client = null;

function getClient() {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.warn('Twilio credentials not set — SMS alerts are disabled.');
    return null;
  }
  if (!client) {
    client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return client;
}

// Sends an SMS to one phone number. Returns true/false for success.
async function sendSMS(to, body) {
  const c = getClient();
  if (!c) return false;
  try {
    await c.messages.create({ to, from: process.env.TWILIO_PHONE_NUMBER, body });
    return true;
  } catch (err) {
    console.error(`Failed to send SMS to ${to}:`, err.message);
    return false;
  }
}

module.exports = { sendSMS };
