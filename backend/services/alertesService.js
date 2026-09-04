const pool = require("../config/db");

const SEUIL_CRITIQUE = 15;

// ============================================================
// CALCUL POURCENTAGE
// ============================================================

function calculerPourcentage(niveau, capacite) {
  const n = Number(niveau);
  const c = Number(capacite);

  if (
    !Number.isFinite(n) ||
    !Number.isFinite(c) ||
    c <= 0
  ) {
    return null;
  }

  return Math.max(
    0,
    Math.min(100, Math.round((n / c) * 100))
  );
}


// ============================================================
// NORMALISER LE NOM
// ============================================================

function normaliserNom(nom) {
  return String(nom || "")
    .trim()
    .replace(/\s+/g, " ");
}


// ============================================================
// CRÉER / RÉACTIVER / METTRE À JOUR UNE ALERTE
// ============================================================

async function gererAlerte(
  imprimanteId,
  nom,
  description
) {
  const nomNormalise = normaliserNom(nom);

  if (!nomNormalise) {
    return;
  }

  // ----------------------------------------------------------
  // Chercher UNE alerte active portant ce nom
  // ----------------------------------------------------------

  const [active] = await pool.query(
    `
    SELECT id
    FROM alerte
    WHERE imprimante_id = ?
      AND nom = ?
      AND statut = 'ACTIVE'
    ORDER BY created_at DESC, id DESC
    LIMIT 1
    `,
    [
      imprimanteId,
      nomNormalise,
    ]
  );

  // ----------------------------------------------------------
  // Une alerte est déjà active
  // → on met simplement sa description à jour
  // ----------------------------------------------------------

  if (active.length > 0) {
    await pool.query(
      `
      UPDATE alerte
      SET description = ?
      WHERE id = ?
      `,
      [
        description,
        active[0].id,
      ]
    );

    return;
  }

  // ----------------------------------------------------------
  // Aucune alerte active
  // → créer une nouvelle occurrence
  // ----------------------------------------------------------

  await pool.query(
    `
    INSERT INTO alerte
    (
      imprimante_id,
      nom,
      description,
      statut
    )
    VALUES (?, ?, ?, 'ACTIVE')
    `,
    [
      imprimanteId,
      nomNormalise,
      description,
    ]
  );

  console.log(
    `[ALERTE] Nouvelle alerte créée : ${nomNormalise}`
  );
}


// ============================================================
// RÉSOUDRE UNE ALERTE
// ============================================================

async function resoudreAlerte(
  imprimanteId,
  nom
) {
  const nomNormalise = normaliserNom(nom);

  if (!nomNormalise) {
    return;
  }

  const [result] = await pool.query(
    `
    UPDATE alerte
    SET statut = 'RESOLUE'
    WHERE imprimante_id = ?
      AND nom = ?
      AND statut = 'ACTIVE'
    `,
    [
      imprimanteId,
      nomNormalise,
    ]
  );

  if (result.affectedRows > 0) {
    console.log(
      `[ALERTE] Résolue : ${nomNormalise}`
    );
  }
}


// ============================================================
// RÉSOUDRE LES ALERTES ORPHELINES
// ============================================================
//
// IMPORTANT :
// Cette fonction résout uniquement les anciennes alertes
// dont le nom ne correspond plus à un composant détecté.
//
// Elle NE résout PAS les alertes actuelles.
//
// Exemple des noms actuels :
//
// Toner (Cyan) faible
// Toner (Magenta) faible
// Toner (Yellow) faible
// Toner (Black) faible
//
// Papier faible - Tray 1
// Papier faible - Tray 2
// Papier faible - Tray 3
// Papier faible - Bypass Tray
//
// ============================================================

async function resoudreAlertesOrphelines(
  imprimanteId,
  tousLesNomsAttendus
) {
  if (!Array.isArray(tousLesNomsAttendus)) {
    return;
  }

  const noms = tousLesNomsAttendus
    .map(normaliserNom)
    .filter(Boolean);

  // ----------------------------------------------------------
  // Sécurité :
  // si aucun nom n'est disponible, on ne touche à rien.
  // ----------------------------------------------------------

  if (noms.length === 0) {
    return;
  }

  // ----------------------------------------------------------
  // Supprimer les doublons
  // ----------------------------------------------------------

  const nomsUniques = [...new Set(noms)];

  const placeholders = nomsUniques
    .map(() => "?")
    .join(",");

  // ----------------------------------------------------------
  // Résoudre uniquement les anciennes alertes ACTIVES
  // qui ne correspondent plus aux composants actuels.
  // ----------------------------------------------------------

  const [result] = await pool.query(
    `
    UPDATE alerte
    SET statut = 'RESOLUE'
    WHERE imprimante_id = ?
      AND statut = 'ACTIVE'
      AND nom NOT IN (${placeholders})
    `,
    [
      imprimanteId,
      ...nomsUniques,
    ]
  );

  if (result.affectedRows > 0) {
    console.log(
      `[ALERTE] ${result.affectedRows} alerte(s) orpheline(s) résolue(s)`
    );
  }
}


// ============================================================
// TONERS
// ============================================================

async function verifierSeuilsConsommables(
  imprimanteId,
  toners = []
) {
  try {
    if (!Array.isArray(toners)) {
      return;
    }

    for (const toner of toners) {

      // ------------------------------------------------------
      // Calcul du pourcentage
      // ------------------------------------------------------

      const pourcentage = calculerPourcentage(
        toner?.niveau,
        toner?.capacite
      );

      if (pourcentage === null) {
        continue;
      }

      // ------------------------------------------------------
      // Nom réel du toner
      // ------------------------------------------------------

      const nomToner = normaliserNom(
        toner?.description || "Toner"
      );

      const nomAlerte =
        `${nomToner} faible`;

      console.log(
        `[Alerte] ${nomToner} : ${pourcentage}%`
      );

      // ------------------------------------------------------
      // Niveau normal
      // ------------------------------------------------------

      if (pourcentage >= SEUIL_CRITIQUE) {
        await resoudreAlerte(
          imprimanteId,
          nomAlerte
        );

        continue;
      }

      // ------------------------------------------------------
      // Niveau critique
      // ------------------------------------------------------

      const description =
        `Niveau restant : ${pourcentage}%, remplacement recommandé`;

      await gererAlerte(
        imprimanteId,
        nomAlerte,
        description
      );
    }

  } catch (err) {

    console.error(
      `[ALERTE] Erreur consommables imprimante ${imprimanteId}:`,
      err.message
    );

    throw err;
  }
}


// ============================================================
// BACS PAPIER
// ============================================================

async function verifierSeuilPlateau(
  imprimanteId,
  trays = []
) {
  try {
    if (!Array.isArray(trays)) {
      return;
    }

    for (const tray of trays) {

      // ------------------------------------------------------
      // Calcul du pourcentage
      // ------------------------------------------------------

      const pourcentage = calculerPourcentage(
        tray?.niveau,
        tray?.capacite
      );

      if (pourcentage === null) {
        continue;
      }

      // ------------------------------------------------------
      // Nom réel du bac
      // ------------------------------------------------------

      const nomBac = normaliserNom(
        tray?.nom || "Bac principal"
      );

      const nomAlerte =
        `Papier faible - ${nomBac}`;

      console.log(
        `[Alerte] ${nomBac} : ${pourcentage}%`
      );

      // ------------------------------------------------------
      // Niveau normal
      // ------------------------------------------------------

      if (pourcentage >= SEUIL_CRITIQUE) {
        await resoudreAlerte(
          imprimanteId,
          nomAlerte
        );

        continue;
      }

      // ------------------------------------------------------
      // Niveau faible
      // ------------------------------------------------------

      const description =
        `Bac ${nomBac} à ${pourcentage}%, réapprovisionnement nécessaire`;

      await gererAlerte(
        imprimanteId,
        nomAlerte,
        description
      );
    }

  } catch (err) {

    console.error(
      `[ALERTE] Erreur plateaux imprimante ${imprimanteId}:`,
      err.message
    );

    throw err;
  }
}


// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  verifierSeuilsConsommables,
  verifierSeuilPlateau,
  resoudreAlertesOrphelines,
};