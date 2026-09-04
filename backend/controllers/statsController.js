const pool = require("../config/db");

const {
  pollAllPrinters,
} = require("../jobs/pollingJob");

// ============================================================
// CONFIGURATION
// ============================================================

const TONER_REGEX = "^Toner \\\\([^)]+\\\\)$";


// ============================================================
// UTILITAIRES
// ============================================================

function toNumber(value) {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
}


// ============================================================
// RÉCUPÉRER LE DERNIER RELEVÉ PAR IMPRIMANTE
// ============================================================

async function getDerniereDatePlateau() {
  const [rows] = await pool.query(`
    SELECT
      imprimante_id,
      MAX(releve_a) AS derniere_date
    FROM etat_plateau
    GROUP BY imprimante_id
  `);

  return rows;
}


async function getDerniereDateConsommable() {
  const [rows] = await pool.query(`
    SELECT
      imprimante_id,
      MAX(releve_a) AS derniere_date
    FROM etat_consommable
    WHERE TRIM(composant) REGEXP '${TONER_REGEX}'
    GROUP BY imprimante_id
  `);

  return rows;
}


async function getDerniereDateImpression() {
  const [rows] = await pool.query(`
    SELECT
      imprimante_id,
      MAX(date_impr) AS derniere_date
    FROM etat_impression
    WHERE type = 'COMPTEUR'
    GROUP BY imprimante_id
  `);

  return rows;
}


// ============================================================
// OVERVIEW
// ============================================================

async function getOverview(req, res) {
  try {

    // --------------------------------------------------------
    // DERNIER CYCLE DES BACS
    // --------------------------------------------------------

    const [plateaux] = await pool.query(`
      SELECT
        ep.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM etat_plateau ep
      INNER JOIN imprimante i
        ON i.id = ep.imprimante_id
      INNER JOIN (
        SELECT
          imprimante_id,
          MAX(releve_a) AS derniere_date
        FROM etat_plateau
        GROUP BY imprimante_id
      ) dernier
        ON dernier.imprimante_id = ep.imprimante_id
       AND dernier.derniere_date = ep.releve_a
      ORDER BY
        ep.imprimante_id,
        ep.id
    `);


    // --------------------------------------------------------
    // DERNIER CYCLE DES CONSOMMABLES
    // --------------------------------------------------------

    const [consommables] = await pool.query(`
      SELECT
        ec.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM etat_consommable ec
      INNER JOIN imprimante i
        ON i.id = ec.imprimante_id
      INNER JOIN (
        SELECT
          imprimante_id,
          MAX(releve_a) AS derniere_date
        FROM etat_consommable
        WHERE TRIM(composant) REGEXP '${TONER_REGEX}'
        GROUP BY imprimante_id
      ) dernier
        ON dernier.imprimante_id = ec.imprimante_id
       AND dernier.derniere_date = ec.releve_a
      WHERE TRIM(ec.composant) REGEXP '${TONER_REGEX}'
      ORDER BY
        ec.imprimante_id,
        ec.id
    `);


    // --------------------------------------------------------
    // DERNIER COMPTEUR DE CHAQUE IMPRIMANTE
    // --------------------------------------------------------

    const [impressions] = await pool.query(`
      SELECT
        ei.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM etat_impression ei
      INNER JOIN imprimante i
        ON i.id = ei.imprimante_id
      INNER JOIN (
        SELECT
          imprimante_id,
          MAX(date_impr) AS derniere_date
        FROM etat_impression
        WHERE type = 'COMPTEUR'
        GROUP BY imprimante_id
      ) dernier
        ON dernier.imprimante_id = ei.imprimante_id
       AND dernier.derniere_date = ei.date_impr
      WHERE ei.type = 'COMPTEUR'
      ORDER BY
        ei.imprimante_id
    `);


    // --------------------------------------------------------
    // COMPTEUR TOTAL
    // --------------------------------------------------------

    const compteurPages = impressions.reduce(
      (total, ligne) => {
        return total + toNumber(ligne.nbr_pages);
      },
      0
    );


    // --------------------------------------------------------
    // IMPRESSIONS DU JOUR
    // --------------------------------------------------------

    let impressionsAujourdhui = 0;

    try {

      const [dernieres] = await pool.query(`
        SELECT
          ei.imprimante_id,
          ei.nbr_pages,
          ei.date_impr
        FROM etat_impression ei
        INNER JOIN (
          SELECT
            imprimante_id,
            MAX(date_impr) AS derniere_date
          FROM etat_impression
          WHERE
            type = 'COMPTEUR'
            AND DATE(date_impr) = CURDATE()
          GROUP BY imprimante_id
        ) d
          ON d.imprimante_id = ei.imprimante_id
         AND d.derniere_date = ei.date_impr
        WHERE ei.type = 'COMPTEUR'
      `);


      for (const actuel of dernieres) {

        const [precedents] = await pool.query(
          `
          SELECT
            nbr_pages
          FROM etat_impression
          WHERE
            imprimante_id = ?
            AND type = 'COMPTEUR'
            AND date_impr < CURDATE()
          ORDER BY date_impr DESC
          LIMIT 1
          `,
          [actuel.imprimante_id]
        );


        const compteurActuel =
          toNumber(actuel.nbr_pages);


        const compteurPrecedent =
          precedents.length > 0
            ? toNumber(precedents[0].nbr_pages)
            : compteurActuel;


        const difference =
          compteurActuel - compteurPrecedent;


        if (difference > 0) {
          impressionsAujourdhui += difference;
        }
      }

    } catch (err) {

      console.warn(
        "[Stats] Impossible de calculer les impressions du jour :",
        err.message
      );

      impressionsAujourdhui = 0;
    }


    // --------------------------------------------------------
    // ALERTES ACTIVES
    // --------------------------------------------------------

    let alertesAujourdhui = 0;

    try {

      const [alertes] = await pool.query(`
        SELECT COUNT(*) AS total
        FROM alerte
        WHERE statut = 'ACTIVE'
      `);

      alertesAujourdhui =
        toNumber(alertes[0]?.total);

    } catch (err) {

      console.warn(
        "[Stats] Impossible de compter les alertes :",
        err.message
      );
    }


    // --------------------------------------------------------
    // COMPATIBILITÉ ANCIEN DASHBOARD
    // --------------------------------------------------------

    const plateau =
      plateaux.length > 0
        ? plateaux[0]
        : null;


    // --------------------------------------------------------
    // RÉPONSE
    // --------------------------------------------------------

    res.json({
      plateau,
      plateaux,
      consommables,
      impressions,
      compteurPages,
      impressionsAujourdhui,
      alertesAujourdhui,
    });

  } catch (err) {

    console.error(
      "Erreur getOverview :",
      err
    );

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// ALERTES
// ============================================================

async function getAlertes(req, res) {
  try {

    const [rows] = await pool.query(`
      SELECT
        a.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM alerte a
      LEFT JOIN imprimante i
        ON i.id = a.imprimante_id
      WHERE a.statut = 'ACTIVE'
      ORDER BY a.created_at DESC
      LIMIT 50
    `);

    res.json(rows);

  } catch (err) {

    console.error(
      "Erreur getAlertes :",
      err
    );

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// HISTORIQUE CONSOMMABLES
// ============================================================

async function getHistoriqueConsommables(req, res) {
  try {

    const [rows] = await pool.query(`
      SELECT
        ec.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM etat_consommable ec
      INNER JOIN imprimante i
        ON i.id = ec.imprimante_id
      WHERE TRIM(ec.composant) REGEXP '${TONER_REGEX}'
      ORDER BY ec.releve_a DESC
      LIMIT 200
    `);

    res.json(rows);

  } catch (err) {

    console.error(
      "Erreur getHistoriqueConsommables :",
      err
    );

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// HISTORIQUE PAPIER
// ============================================================

async function getHistoriquePlateau(req, res) {
  try {

    const [rows] = await pool.query(`
      SELECT
        ep.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM etat_plateau ep
      INNER JOIN imprimante i
        ON i.id = ep.imprimante_id
      ORDER BY ep.releve_a DESC
      LIMIT 200
    `);

    res.json(rows);

  } catch (err) {

    console.error(
      "Erreur getHistoriquePlateau :",
      err
    );

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// DERNIER ÉTAT DES BACS
// ============================================================

async function getPlateau(req, res) {
  try {

    /*
     * IMPORTANT :
     *
     * On prend le MAX(releve_a) de l'imprimante entière.
     *
     * Avant :
     *
     *   MAX(releve_a) par nom de bac
     *
     * Cela conservait par exemple :
     *
     *   Bac principal → ancien relevé du 28/08
     *
     * alors que les bacs SNMP étaient du 02/09.
     *
     * Maintenant tous les bacs viennent
     * du même cycle de polling.
     */

    const [rows] = await pool.query(`
      SELECT
        ep.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM etat_plateau ep
      INNER JOIN imprimante i
        ON i.id = ep.imprimante_id
      INNER JOIN (
        SELECT
          imprimante_id,
          MAX(releve_a) AS derniere_date
        FROM etat_plateau
        GROUP BY imprimante_id
      ) dernier
        ON dernier.imprimante_id = ep.imprimante_id
       AND dernier.derniere_date = ep.releve_a
      ORDER BY
        ep.imprimante_id,
        ep.id
    `);

    res.json(rows);

  } catch (err) {

    console.error(
      "Erreur getPlateau :",
      err
    );

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// DERNIER ÉTAT DES CONSOMMABLES
// ============================================================

async function getConsommables(req, res) {
  try {

    /*
     * Même principe que pour les bacs :
     *
     * On récupère le dernier cycle global
     * de chaque imprimante.
     */

    const [rows] = await pool.query(`
      SELECT
        ec.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM etat_consommable ec
      INNER JOIN imprimante i
        ON i.id = ec.imprimante_id
      INNER JOIN (
        SELECT
          imprimante_id,
          MAX(releve_a) AS derniere_date
        FROM etat_consommable
        WHERE TRIM(composant) REGEXP '${TONER_REGEX}'
        GROUP BY imprimante_id
      ) dernier
        ON dernier.imprimante_id = ec.imprimante_id
       AND dernier.derniere_date = ec.releve_a
      WHERE TRIM(ec.composant) REGEXP '${TONER_REGEX}'
      ORDER BY
        ec.imprimante_id,
        ec.id
    `);

    res.json(rows);

  } catch (err) {

    console.error(
      "Erreur getConsommables :",
      err
    );

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// IMPRESSIONS
// ============================================================

async function getImpressions(req, res) {
  try {

    const [rows] = await pool.query(`
      SELECT
        ei.*,
        i.nom AS imprimante_nom,
        i.adresse_ip
      FROM etat_impression ei
      INNER JOIN imprimante i
        ON i.id = ei.imprimante_id
      WHERE ei.type = 'COMPTEUR'
      ORDER BY ei.date_impr DESC
      LIMIT 50
    `);

    res.json(rows);

  } catch (err) {

    console.error(
      "Erreur getImpressions :",
      err
    );

    res.status(500).json({
      message: "Erreur serveur",
      error: err.message,
    });
  }
}


// ============================================================
// IMPORT / POLLING MANUEL
// ============================================================

async function importDonnees(req, res) {
  try {

    console.log(
      "[Stats] Import manuel demandé"
    );

    await pollAllPrinters();

    res.json({
      message: "Import des données terminé",
    });

  } catch (err) {

    console.error(
      "Erreur importDonnees :",
      err
    );

    res.status(500).json({
      message: "Erreur lors de l'import",
      error: err.message,
    });
  }
}


// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  getOverview,
  getAlertes,
  getHistoriqueConsommables,
  getHistoriquePlateau,
  getPlateau,
  getConsommables,
  getImpressions,
  importDonnees,
};  