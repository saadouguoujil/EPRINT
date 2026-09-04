const pool = require("../config/db");

// ============================================================
// CONSULTER LES ALERTES ACTIVES
// ============================================================

async function getAlertes(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT
        a.id,
        a.imprimante_id,
        a.nom,
        a.description,
        a.lien,
        a.created_at,
        a.statut,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM alerte a
      INNER JOIN imprimante i
        ON i.id = a.imprimante_id
      WHERE a.statut = 'ACTIVE'
      ORDER BY a.created_at DESC, a.id DESC
      LIMIT 50
    `);

    res.json(rows);
  } catch (err) {
    console.error("[ALERTES] Erreur getAlertes :", err);

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// DÉTAIL D'UNE ALERTE
// ============================================================

async function getAlerteById(req, res) {
  try {
    const [rows] = await pool.query(
      `
      SELECT
        a.id,
        a.imprimante_id,
        a.nom,
        a.description,
        a.lien,
        a.created_at,
        a.statut,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM alerte a
      INNER JOIN imprimante i
        ON i.id = a.imprimante_id
      WHERE a.id = ?
      `,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Alerte introuvable",
      });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("[ALERTES] Erreur getAlerteById :", err);

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// CRÉER UNE ALERTE MANUELLEMENT
// ============================================================

async function createAlerte(req, res) {
  try {
    const {
      imprimante_id,
      nom,
      description,
      lien,
    } = req.body;

    if (!imprimante_id || !nom) {
      return res.status(400).json({
        message: "imprimante_id et nom requis",
      });
    }

    const [result] = await pool.query(
      `
      INSERT INTO alerte
      (
        imprimante_id,
        nom,
        description,
        lien
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        imprimante_id,
        nom,
        description || null,
        lien || null,
      ]
    );

    res.status(201).json({
      message: "Alerte créée",
      id: result.insertId,
    });
  } catch (err) {
    console.error("[ALERTES] Erreur createAlerte :", err);

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// SUPPRIMER UNE ALERTE
// ============================================================

async function deleteAlerte(req, res) {
  try {
    const [result] = await pool.query(
      `
      DELETE FROM alerte
      WHERE id = ?
      `,
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Alerte introuvable",
      });
    }

    res.json({
      message: "Alerte supprimée",
    });
  } catch (err) {
    console.error("[ALERTES] Erreur deleteAlerte :", err);

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  getAlertes,
  getAlerteById,
  createAlerte,
  deleteAlerte,
};
