const nodemailer = require("nodemailer");
const env = require("../config/env");

const isConfigured = () => Boolean(env.SMTP_URL && env.MAIL_FROM && env.PASSWORD_RESET_URL);
async function sendPasswordReset(to, token) {
  const url = new URL(env.PASSWORD_RESET_URL);
  url.searchParams.set("token", token);
  await nodemailer.createTransport(env.SMTP_URL).sendMail({
    from: env.MAIL_FROM, to, subject: "Reset your SLICKO password",
    text: `Reset your password using this link (valid for 30 minutes):\n${url}\n\nIf you did not ask for this, ignore this email.`
  });
}
module.exports = { isConfigured, sendPasswordReset };
