const pool = require("../config/db");

// --- Historique du jour (par défaut) ---
async function getToday(req, res) {
  try {
    const isAdmin = req.user.role === "ADMINISTRATEUR";

    let query = `
      SELECT h.*, c.pseudo, c.nom, c.prenom
      FROM historique_activite h
      JOIN compte c ON c.id = h.compte_id
      WHERE DATE(h.date_exacte) = CURDATE()
    `;
    const params = [];

    // Un utilisateur normal ne voit que son propre historique, l'admin voit tout
    if (!isAdmin) {
      query += " AND h.compte_id = ?";
      params.push(req.user.id);
    }

    query += " ORDER BY h.date_exacte DESC";

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Historique filtré par date précise (?date=2026-08-10) ---
async function getByDate(req, res) {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: "Paramètre 'date' requis (YYYY-MM-DD)" });

    const isAdmin = req.user.role === "ADMINISTRATEUR";
    let query = `
      SELECT h.*, c.pseudo, c.nom, c.prenom
      FROM historique_activite h
      JOIN compte c ON c.id = h.compte_id
      WHERE DATE(h.date_exacte) = ?
    `;
    const params = [date];

    if (!isAdmin) {
      query += " AND h.compte_id = ?";
      params.push(req.user.id);
    }
    query += " ORDER BY h.date_exacte DESC";

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Enregistrer une action (utilisé en interne par les autres contrôleurs) ---
async function logActivity(compteId, action) {
  await pool.query(
    "INSERT INTO historique_activite (compte_id, action) VALUES (?, ?)",
    [compteId, action]
  );
}

module.exports = { getToday, getByDate, logActivity };
