const pool = require("../config/db");

// ============================================================
// CONSTANTES
// ============================================================

const COULEURS_TONER = [
  "Black",
  "Cyan",
  "Magenta",
  "Yellow",
];

const NOMS_BACS = [
  "Tray 1",
  "Tray 2",
  "Tray 3",
  "Bypass Tray",
];


// ============================================================
// UTILITAIRE
// ============================================================

function limiterPourcentage(value) {
  const nombre = Number(value);

  if (!Number.isFinite(nombre)) {
    return 100;
  }

  return Math.max(
    0,
    Math.min(100, Math.round(nombre))
  );
}


// ============================================================
// RÉCUPÉRER LE DERNIER TONER DE CHAQUE COULEUR
// ============================================================

async function recupererDerniersToners(imprimanteId) {
  const [rows] = await pool.query(
    `
    SELECT
      composant,
      vie_restante,
      releve_a,
      id
    FROM etat_consommable
    WHERE imprimante_id = ?
      AND composant IN (
        'Toner (Black)',
        'Toner (Cyan)',
        'Toner (Magenta)',
        'Toner (Yellow)'
      )
    ORDER BY
      releve_a DESC,
      id DESC
    `,
    [imprimanteId]
  );

  const map = new Map();

  for (const row of rows) {
    const composant = String(
      row.composant || ""
    ).trim();

    if (!map.has(composant)) {
      map.set(
        composant,
        limiterPourcentage(
          row.vie_restante
        )
      );
    }
  }

  return map;
}


// ============================================================
// SIMULER LES TONERS
// ============================================================

async function simulerToners(imprimanteId) {
  const tonerMap =
    await recupererDerniersToners(
      imprimanteId
    );

  return COULEURS_TONER.map(
    (couleur) => {
      const description =
        `Toner (${couleur})`;

      let niveau =
        tonerMap.get(description) ?? 100;

      // Diminution progressive
      const diminution =
        Math.floor(
          Math.random() * 3
        );

      niveau -= diminution;

      niveau =
        limiterPourcentage(niveau);

      // Simulation d'un remplacement
      if (niveau <= 5) {
        niveau = 100;
      }

      return {
        index: couleur,
        description,
        niveau,
        capacite: 100,
      };
    }
  );
}


// ============================================================
// RÉCUPÉRER LE DERNIER ÉTAT DE CHAQUE BAC
// ============================================================

async function recupererDerniersBacs(imprimanteId) {
  const [rows] = await pool.query(
    `
    SELECT
      nom,
      pourcentage_qte,
      releve_a,
      id
    FROM etat_plateau
    WHERE imprimante_id = ?
      AND nom IN (
        'Tray 1',
        'Tray 2',
        'Tray 3',
        'Bypass Tray'
      )
    ORDER BY
      releve_a DESC,
      id DESC
    `,
    [imprimanteId]
  );

  const map = new Map();

  for (const row of rows) {
    const nom = String(
      row.nom || ""
    ).trim();

    if (!map.has(nom)) {
      map.set(
        nom,
        limiterPourcentage(
          row.pourcentage_qte
        )
      );
    }
  }

  return map;
}


// ============================================================
// SIMULER LES BACS
// ============================================================

async function simulerBacs(imprimanteId) {
  const trayMap =
    await recupererDerniersBacs(
      imprimanteId
    );

  return NOMS_BACS.map(
    (nom) => {
      let niveau =
        trayMap.get(nom) ?? 100;

      // Diminution progressive
      const diminution =
        Math.floor(
          Math.random() * 6
        );

      niveau -= diminution;

      niveau =
        limiterPourcentage(niveau);

      // Simulation d'un remplissage
      if (niveau <= 5) {
        niveau = 100;
      }

      return {
        nom,
        niveau,
        capacite: 100,
      };
    }
  );
}


// ============================================================
// RÉCUPÉRER LE COMPTEUR
// ============================================================

async function recupererCompteur(imprimanteId) {
  const [rows] = await pool.query(
    `
    SELECT
      dernier_compteur_pages
    FROM imprimante
    WHERE id = ?
    LIMIT 1
    `,
    [imprimanteId]
  );

  return Number(
    rows[0]?.dernier_compteur_pages ?? 0
  );
}


// ============================================================
// SIMULATION PRINCIPALE
// ============================================================

async function simulatePrinter(imprimanteId) {
  console.log(
    `[Simulation] Simulation de l'imprimante ${imprimanteId}`
  );

  // ----------------------------------------------------------
  // TONERS
  // ----------------------------------------------------------

  const toners =
    await simulerToners(
      imprimanteId
    );

  // ----------------------------------------------------------
  // BACS
  // ----------------------------------------------------------

  const trays =
    await simulerBacs(
      imprimanteId
    );

  // ----------------------------------------------------------
  // COMPTEUR
  // ----------------------------------------------------------

  const compteurActuel =
    await recupererCompteur(
      imprimanteId
    );

  const pagesSimulees =
    Math.floor(
      Math.random() * 8
    );

  const compteurPages =
    compteurActuel +
    pagesSimulees;

  // ----------------------------------------------------------
  // LOG
  // ----------------------------------------------------------

  console.log(
    `[Simulation] Toners : ${toners
      .map(
        (t) =>
          `${t.description}=${t.niveau}%`
      )
      .join(", ")}`
  );

  console.log(
    `[Simulation] Bacs : ${trays
      .map(
        (t) =>
          `${t.nom}=${t.niveau}%`
      )
      .join(", ")}`
  );

  console.log(
    `[Simulation] Compteur : ${compteurActuel} → ${compteurPages}`
  );

  // ----------------------------------------------------------
  // RÉSULTAT
  // ----------------------------------------------------------

  return {
    source: "SIMULATION",

    toners,

    trays,

    compteurPages,

    pagesSimulees,
  };
}


// ============================================================
// EXPORT
// ============================================================

module.exports = {
  simulatePrinter,
};