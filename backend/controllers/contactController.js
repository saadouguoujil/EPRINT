const pool = require("../config/db");
const { sendConfirmationEmail } = require("../services/emailService");

// --- Envoyer_Formulaire ---
async function sendMessage(req, res) {
  try {
    const { nom, email, sujet, contenu } = req.body;

    if (!nom || !email || !sujet || !contenu) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Adresse email invalide" });
    }

    const [result] = await pool.query(
      `INSERT INTO message_contact (nom, email, sujet, contenu) VALUES (?, ?, ?, ?)`,
      [nom, email, sujet, contenu]
    );

    // Envoyer_Email_Conf — voir étape 2 pour l'implémentation réelle
    // await sendConfirmationEmail(email, nom);

    res.status(201).json({ message: "Message envoyé avec succès", id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Consulter les messages reçus (réservé admin) ---
async function getMessages(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM message_contact ORDER BY created_at DESC LIMIT 100`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

module.exports = { sendMessage, getMessages };