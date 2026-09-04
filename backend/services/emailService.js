const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", // ou un autre fournisseur SMTP
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD, // mot de passe d'application, pas le mot de passe du compte
  },
});

async function sendConfirmationEmail(destinataire, nom) {
  await transporter.sendMail({
    from: `"EPRINT" <${process.env.EMAIL_USER}>`,
    to: destinataire,
    subject: "Confirmation de réception — EPRINT",
    html: `
      <p>Bonjour ${nom},</p>
      <p>Nous avons bien reçu votre message et reviendrons vers vous rapidement.</p>
      <p>— L'équipe EPRINT</p>
    `,
  });
}

module.exports = { sendConfirmationEmail };