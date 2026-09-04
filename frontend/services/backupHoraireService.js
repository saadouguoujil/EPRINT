const pool = require("../config/db");

async function creerSnapshotHoraire(imprimanteId) {
  const now = new Date();
  const dateJour = now.toISOString().split("T")[0]; // "2026-08-21"
  const heure = now.getHours(); // 0-23

  // Récupère le dernier état connu (consommables + plateau) à cet instant
  const [consommables] = await pool.query(
    `SELECT ec.* FROM etat_consommable ec
     INNER JOIN (
       SELECT composant, MAX(releve_a) AS derniere
       FROM etat_consommable WHERE imprimante_id = ?
       GROUP BY composant
     ) latest ON ec.composant = latest.composant AND ec.releve_a = latest.derniere
     WHERE ec.imprimante_id = ?`,
    [imprimanteId, imprimanteId]
  );

  const [plateau] = await pool.query(
    `SELECT * FROM etat_plateau WHERE imprimante_id = ? ORDER BY releve_a DESC LIMIT 1`,
    [imprimanteId]
  );

  const snapshot = { consommables, plateau: plateau[0] || null };

  try {
    await pool.query(
      `INSERT INTO backup_horaire (imprimante_id, date_jour, heure, donnees_json) VALUES (?, ?, ?, ?)`,
      [imprimanteId, dateJour, heure, JSON.stringify(snapshot)]
    );
    return { created: true, heure };
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return { created: false, reason: "Snapshot déjà existant pour cette heure" };
    }
    throw err;
  }
}

async function creerSnapshotsToutesImprimantes() {
  const [imprimantes] = await pool.query("SELECT id FROM imprimante");
  const resultats = [];
  for (const imp of imprimantes) {
    const res = await creerSnapshotHoraire(imp.id);
    resultats.push({ imprimanteId: imp.id, ...res });
  }
  return resultats;
}

module.exports = { creerSnapshotHoraire, creerSnapshotsToutesImprimantes };