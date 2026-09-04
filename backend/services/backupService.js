const pool = require("../config/db");

// Capture l'état actuel (dernier relevé) de tous les consommables + plateaux de toutes les imprimantes
async function captureSnapshot() {
  const [consommables] = await pool.query(`
    SELECT ec.imprimante_id, i.nom AS imprimante_nom, ec.composant, ec.etat, ec.vie_restante, ec.source
    FROM etat_consommable ec
    INNER JOIN (
      SELECT imprimante_id, composant, MAX(releve_a) AS derniere
      FROM etat_consommable GROUP BY imprimante_id, composant
    ) latest ON ec.imprimante_id = latest.imprimante_id
      AND ec.composant = latest.composant AND ec.releve_a = latest.derniere
    JOIN imprimante i ON i.id = ec.imprimante_id
  `);

  const [plateaux] = await pool.query(`
    SELECT ep.imprimante_id, i.nom AS imprimante_nom, ep.pourcentage_qte, ep.etat, ep.source
    FROM etat_plateau ep
    INNER JOIN (
      SELECT imprimante_id, MAX(releve_a) AS derniere
      FROM etat_plateau GROUP BY imprimante_id
    ) latest ON ep.imprimante_id = latest.imprimante_id AND ep.releve_a = latest.derniere
    JOIN imprimante i ON i.id = ep.imprimante_id
  `);

  return { consommables, plateaux };
}

// --- Sauvegarde horaire (automatique, toutes les heures) ---
async function createHourlyBackup() {
  const snapshot = await captureSnapshot();
  const nbEntrees = snapshot.consommables.length + snapshot.plateaux.length;

  const [result] = await pool.query(
    `INSERT INTO backup_horaire (donnees_json, nb_entrees) VALUES (?, ?)`,
    [JSON.stringify(snapshot), nbEntrees]
  );
  return { id: result.insertId, nbEntrees };
}

// --- Sauvegarde mensuelle (manuelle ou automatique le 1er du mois) ---
async function createMonthlyBackup(adminId, moisOverride = null) {
  const now = new Date();
  const mois = moisOverride || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [existing] = await pool.query(
    "SELECT id FROM backup_mensuel WHERE mois = ?", [mois]
  );
  if (existing.length > 0) {
    throw new Error(`Un backup existe déjà pour ${mois}`);
  }

  const snapshot = await captureSnapshot();
  const [result] = await pool.query(
    `INSERT INTO backup_mensuel (admin_id, mois, donnees_json) VALUES (?, ?, ?)`,
    [adminId, mois, JSON.stringify(snapshot)]
  );
  return { id: result.insertId, mois, nbEntrees: snapshot.consommables.length + snapshot.plateaux.length };
}

module.exports = { captureSnapshot, createHourlyBackup, createMonthlyBackup };