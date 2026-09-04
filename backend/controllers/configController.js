const pool = require("../config/db");

async function getConfig(req, res) {
  try {
    const [rows] = await pool.query("SELECT * FROM configuration WHERE id = 1");
    const [imprimantes] = await pool.query(
      "SELECT id, nom, adresse_ip, dernier_statut, derniere_verification FROM imprimante"
    );
    res.json({ configuration: rows[0], imprimantes });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

async function updateMode(req, res) {
  try {
    const { mode } = req.body;
    if (!["auto", "simulation", "reel"].includes(mode)) {
      return res.status(400).json({ message: "Mode invalide" });
    }
    await pool.query("UPDATE configuration SET mode = ? WHERE id = 1", [mode]);
    res.json({ message: `Mode changé pour : ${mode}` });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

module.exports = { getConfig, updateMode };