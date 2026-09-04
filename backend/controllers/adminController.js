const pool = require("../config/db");
const { logActivity } = require("./historiqueController");
const { createHourlyBackup, createMonthlyBackup } = require("../services/backupService");

// --- Gerer_Compte_Utilisateurs : lister tous les comptes ---
async function getUsers(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT id, nom, prenom, pseudo, profession, role, created_at FROM compte ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Modifier le rôle d'un utilisateur ---
async function updateUserRole(req, res) {
  try {
    const { role } = req.body;
    if (!["UTILISATEUR", "ADMINISTRATEUR"].includes(role)) {
      return res.status(400).json({ message: "Rôle invalide" });
    }
    await pool.query("UPDATE compte SET role = ? WHERE id = ?", [role, req.params.id]);
    res.json({ message: "Rôle mis à jour" });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Supprimer un compte utilisateur (par l'admin) ---
async function deleteUser(req, res) {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ message: "Impossible de supprimer votre propre compte ici" });
    }
    await pool.query("DELETE FROM compte WHERE id = ?", [req.params.id]);
    res.json({ message: "Compte supprimé" });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Saisie_BACKUP_Mensuel : créer un backup du mois en cours ---
async function createBackup(req, res) {
  try {
    const result = await createMonthlyBackup(req.user.id);
    await logActivity(req.user.id, `Sauvegarde mensuelle créée (${result.mois})`);
    res.status(201).json({ message: "Backup créé", ...result });
  } catch (err) {
    res.status(409).json({ message: err.message });
  }
}

// --- Lister les backups existants ---
async function getBackups(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT b.id, b.mois, b.created_at, c.pseudo AS admin_pseudo, JSON_LENGTH(b.donnees_json) AS nb_entrees
      FROM backup_mensuel b
      LEFT JOIN compte c ON c.id = b.admin_id
      ORDER BY b.mois DESC
    `);
    res.json(rows.map(r => ({ ...r, admin_pseudo: r.admin_pseudo || "Système (auto)" })));
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Voir le détail d'un backup précis ---
async function getBackupById(req, res) {
  try {
    const [rows] = await pool.query("SELECT * FROM backup_mensuel WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Backup introuvable" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Liste des backups horaires pour une date donnée (?date=2026-08-21) ---
async function getHourlyBackups(req, res) {
  try {
    const date = req.query.date || new Date().toISOString().split("T")[0];
    const [rows] = await pool.query(
      `SELECT id, date_heure, nb_entrees FROM backup_horaire
       WHERE DATE(date_heure) = ? ORDER BY date_heure ASC`,
      [date]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Détail d'une sauvegarde horaire précise ---
async function getHourlyBackupById(req, res) {
  try {
    const [rows] = await pool.query("SELECT * FROM backup_horaire WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Sauvegarde introuvable" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Déclencher une sauvegarde horaire manuellement (utile en dev/démo) ---
async function triggerHourlyBackup(req, res) {
  try {
    const result = await createHourlyBackup();
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

// --- Détail d'un backup mensuel précis ---
async function getBackupById(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT b.*, c.pseudo AS admin_pseudo
       FROM backup_mensuel b
       LEFT JOIN compte c ON c.id = b.admin_id
       WHERE b.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Backup introuvable" });
    const backup = rows[0];
    res.json({
      ...backup,
      admin_pseudo: backup.admin_pseudo || "Système (auto)",
      donnees_json: typeof backup.donnees_json === "string" ? JSON.parse(backup.donnees_json) : backup.donnees_json,
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

async function getHourlyBackupById(req, res) {
  try {
    const [rows] = await pool.query("SELECT * FROM backup_horaire WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Sauvegarde introuvable" });
    const backup = rows[0];
    res.json({
      ...backup,
      donnees_json: typeof backup.donnees_json === "string" ? JSON.parse(backup.donnees_json) : backup.donnees_json,
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
}

module.exports = {
  getUsers, updateUserRole, deleteUser,
  createBackup, getBackups, getBackupById,
  getHourlyBackups, getHourlyBackupById, triggerHourlyBackup,
};