const cron = require("node-cron");

const pool = require("../config/db");

const {
  pollPrinter,
} = require("../services/snmpService");

const {
  simulatePrinter,
} = require("../services/snmpSimulator");

const {
  verifierSeuilsConsommables,
  verifierSeuilPlateau,
  resoudreAlertesOrphelines,
} = require("../services/alertesService");

// ============================================================
// CONSTANTES
// ============================================================

const SEUIL_CRITIQUE = 15;


// ============================================================
// RÉCUPÉRER LA CONFIGURATION
// ============================================================

async function getConfiguration() {
  const [rows] = await pool.query(`
    SELECT *
    FROM configuration
    WHERE id = 1
    LIMIT 1
  `);

  return rows[0] || {
    mode: "auto",
  };
}


// ============================================================
// NORMALISER UN NOMBRE
// ============================================================

function toNumber(value) {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;
}


// ============================================================
// CALCULER UN POURCENTAGE
// ============================================================

function calculerPourcentage(niveau, capacite) {
  const n = toNumber(niveau);
  const c = toNumber(capacite);

  if (
    n === null ||
    c === null ||
    c <= 0
  ) {
    return null;
  }

  const pourcentage = Math.round(
    (n / c) * 100
  );

  return Math.max(
    0,
    Math.min(100, pourcentage)
  );
}


// ============================================================
// RÉCUPÉRER LES DONNÉES DE L'IMPRIMANTE
// ============================================================

async function resolveData(imp, mode) {

  // ----------------------------------------------------------
  // MODE SIMULATION FORCÉ
  // ----------------------------------------------------------

  if (mode === "simulation") {

    console.log(
      `[SNMP] Mode simulation pour ${imp.adresse_ip}`
    );

    const data = await simulatePrinter(
      imp.id
    );

    return {
      data: {
        ...data,
        source: "SIMULATION",
      },

      statut: "SIMULEE",
    };
  }


  // ----------------------------------------------------------
  // MODE RÉEL FORCÉ
  // ----------------------------------------------------------

  if (mode === "reel") {

    console.log(
      `[SNMP] Mode réel pour ${imp.adresse_ip}`
    );

    console.log(
      `[SNMP] Tentative de connexion réelle à ${imp.adresse_ip}`
    );

    const data = await pollPrinter(
      imp.adresse_ip
    );

    return {
      data: {
        ...data,
        source: "SNMP",
      },

      statut: "EN_LIGNE",
    };
  }


  // ----------------------------------------------------------
  // MODE AUTO
  //
  // On tente toujours le SNMP réel.
  //
  // Si l'imprimante répond :
  //     → SNMP réel
  //
  // Si elle ne répond pas :
  //     → simulation
  // ----------------------------------------------------------

  console.log(
    `[SNMP] Mode AUTO pour ${imp.adresse_ip}`
  );

  try {

    console.log(
      `[SNMP] Tentative de connexion réelle à ${imp.adresse_ip}`
    );

    const data = await pollPrinter(
      imp.adresse_ip
    );

    console.log(
      `[SNMP] ${imp.adresse_ip} accessible → données réelles`
    );

    return {
      data: {
        ...data,
        source: "SNMP",
      },

      statut: "EN_LIGNE",
    };

  } catch (err) {

    console.warn(
      `[SNMP] ${imp.adresse_ip} injoignable : ${err.message}`
    );

    console.warn(
      `[SNMP] ${imp.adresse_ip} → bascule automatique en simulation`
    );

    const data = await simulatePrinter(
      imp.id
    );

    return {
      data: {
        ...data,
        source: "SIMULATION",
      },

      statut: "SIMULEE",
    };
  }
}


// ============================================================
// ENREGISTRER LES TONERS
// ============================================================

async function enregistrerToners(
  imp,
  toners,
  source
) {

  let compteur = 0;

  for (const toner of toners) {

    if (
      toner.niveau === null ||
      toner.capacite === null ||
      toner.niveau === undefined ||
      toner.capacite === undefined
    ) {
      continue;
    }

    const niveau = toNumber(
      toner.niveau
    );

    const capacite = toNumber(
      toner.capacite
    );

    if (
      niveau === null ||
      capacite === null ||
      capacite <= 0
    ) {
      continue;
    }

    const pourcentage =
      calculerPourcentage(
        niveau,
        capacite
      );

    if (pourcentage === null) {
      continue;
    }

    const description =
      String(
        toner.description || "Toner"
      ).trim();

    const etat =
      pourcentage < SEUIL_CRITIQUE
        ? "Critique"
        : "OK";

    console.log(
      `[Toner] ${description} : ${pourcentage}%`
    );

    await pool.query(
      `
      INSERT INTO etat_consommable
      (
        imprimante_id,
        composant,
        etat,
        vie_restante,
        source
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        imp.id,
        description,
        etat,
        pourcentage,
        source,
      ]
    );

    compteur++;
  }

  return compteur;
}


// ============================================================
// ENREGISTRER LES BACS
// ============================================================

async function enregistrerTrays(
  imp,
  trays,
  source
) {

  let compteur = 0;

  for (const tray of trays) {

    if (
      tray.niveau === null ||
      tray.capacite === null ||
      tray.niveau === undefined ||
      tray.capacite === undefined
    ) {
      continue;
    }

    const niveau = toNumber(
      tray.niveau
    );

    const capacite = toNumber(
      tray.capacite
    );

    if (
      niveau === null ||
      capacite === null ||
      capacite <= 0
    ) {
      continue;
    }

    const pourcentage =
      calculerPourcentage(
        niveau,
        capacite
      );

    if (pourcentage === null) {
      continue;
    }

    const nom =
      String(
        tray.nom || "Bac principal"
      ).trim();

    const etat =
      pourcentage < SEUIL_CRITIQUE
        ? "Faible"
        : "OK";

    console.log(
      `[Bac] ${nom} : ${pourcentage}%`
    );

    await pool.query(
      `
      INSERT INTO etat_plateau
      (
        imprimante_id,
        nom,
        etat,
        pourcentage_qte,
        format_papier,
        couleur_papier,
        source
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        imp.id,
        nom,
        etat,
        pourcentage,
        "A4",
        "Blanc",
        source,
      ]
    );

    compteur++;
  }

  return compteur;
}


// ============================================================
// ENREGISTRER LE COMPTEUR DE PAGES
// ============================================================

async function enregistrerCompteur(
  imp,
  compteurPages,
  source
) {

  const compteur =
    toNumber(compteurPages);

  if (compteur === null) {

    console.warn(
      `[Compteur] Valeur invalide pour ${imp.adresse_ip}`
    );

    return false;
  }

  console.log(
    `[Compteur] ${compteur} pages (${source})`
  );


  // ----------------------------------------------------------
  // DERNIER COMPTEUR ENREGISTRÉ
  // ----------------------------------------------------------

  const [dernier] =
    await pool.query(
      `
      SELECT
        nbr_pages,
        source
      FROM etat_impression
      WHERE imprimante_id = ?
        AND type = 'COMPTEUR'
      ORDER BY date_impr DESC
      LIMIT 1
      `,
      [imp.id]
    );


  const dernierCompteur =
    dernier.length > 0
      ? toNumber(
          dernier[0].nbr_pages
        )
      : null;


  const derniereSource =
    dernier.length > 0
      ? dernier[0].source
      : null;


  // ----------------------------------------------------------
  // PREMIER RELEVÉ
  // ----------------------------------------------------------

  if (dernierCompteur === null) {

    console.log(
      `[Compteur] Premier relevé : ${compteur} pages`
    );

    await pool.query(
      `
      INSERT INTO etat_impression
      (
        imprimante_id,
        article_imprime,
        proprietaire,
        type,
        nbr_pages,
        destination,
        interface_hote,
        source
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        imp.id,
        "Compteur imprimante",
        null,
        "COMPTEUR",
        compteur,
        null,
        null,
        source,
      ]
    );


    await pool.query(
      `
      UPDATE imprimante
      SET
        dernier_compteur_pages = ?
      WHERE id = ?
      `,
      [
        compteur,
        imp.id,
      ]
    );


    return true;
  }


  // ----------------------------------------------------------
  // TRANSITION SIMULATION → SNMP
  // ----------------------------------------------------------

  if (
    derniereSource === "SIMULATION" &&
    source === "SNMP"
  ) {

    console.log(
      `[Compteur] Passage SIMULATION → SNMP`
    );

    console.log(
      `[Compteur] Ancienne valeur simulée : ${dernierCompteur}`
    );

    console.log(
      `[Compteur] Nouvelle référence réelle : ${compteur}`
    );


    // --------------------------------------------------------
    // IMPORTANT
    //
    // La différence entre la valeur simulée et la valeur
    // réelle n'est PAS comptabilisée.
    //
    // Le compteur SNMP devient simplement la nouvelle
    // référence réelle.
    // --------------------------------------------------------

    await pool.query(
      `
      INSERT INTO etat_impression
      (
        imprimante_id,
        article_imprime,
        proprietaire,
        type,
        nbr_pages,
        destination,
        interface_hote,
        source
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        imp.id,
        "Compteur imprimante",
        null,
        "COMPTEUR",
        compteur,
        null,
        null,
        source,
      ]
    );


    await pool.query(
      `
      UPDATE imprimante
      SET
        dernier_compteur_pages = ?
      WHERE id = ?
      `,
      [
        compteur,
        imp.id,
      ]
    );


    return true;
  }


  // ----------------------------------------------------------
  // PAS DE CHANGEMENT
  // ----------------------------------------------------------

  if (
    dernierCompteur === compteur
  ) {

    console.log(
      `[Compteur] Aucun changement (${compteur} pages)`
    );


    await pool.query(
      `
      UPDATE imprimante
      SET
        dernier_compteur_pages = ?
      WHERE id = ?
      `,
      [
        compteur,
        imp.id,
      ]
    );


    return false;
  }


  // ----------------------------------------------------------
  // NOUVELLES PAGES
  // ----------------------------------------------------------

  let nouvellesPages = null;


  if (
    compteur > dernierCompteur
  ) {

    nouvellesPages =
      compteur - dernierCompteur;

  } else if (
    compteur < dernierCompteur
  ) {

    console.warn(
      `[Compteur] Retour du compteur détecté : ${dernierCompteur} → ${compteur}`
    );
  }


  // ----------------------------------------------------------
  // ENREGISTREMENT DU RELEVÉ
  // ----------------------------------------------------------

  await pool.query(
    `
    INSERT INTO etat_impression
    (
      imprimante_id,
      article_imprime,
      proprietaire,
      type,
      nbr_pages,
      destination,
      interface_hote,
      source
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      imp.id,
      "Compteur imprimante",
      null,
      "COMPTEUR",
      compteur,
      null,
      null,
      source,
    ]
  );


  // ----------------------------------------------------------
  // MISE À JOUR DU COMPTEUR DE L'IMPRIMANTE
  // ----------------------------------------------------------

  await pool.query(
    `
    UPDATE imprimante
    SET
      dernier_compteur_pages = ?
    WHERE id = ?
    `,
    [
      compteur,
      imp.id,
    ]
  );


  // ----------------------------------------------------------
  // LOG
  // ----------------------------------------------------------

  if (
    nouvellesPages !== null
  ) {

    console.log(
      `[Compteur] Nouvelles pages depuis le dernier relevé : ${nouvellesPages}`
    );
  }


  return true;
}


// ============================================================
// NORMALISER LES DONNÉES
// ============================================================

function normaliserDonnees(data) {

  // ----------------------------------------------------------
  // TONERS
  // ----------------------------------------------------------

  let toners = [];

  if (
    Array.isArray(data?.toners)
  ) {

    toners =
      data.toners
        .map((toner) => ({
          ...toner,

          description:
            String(
              toner.description || "Toner"
            ).trim(),

          niveau:
            toNumber(
              toner.niveau
            ),

          capacite:
            toNumber(
              toner.capacite
            ),
        }))
        .filter(
          (toner) =>
            toner.niveau !== null &&
            toner.capacite !== null &&
            toner.capacite > 0
        );

  } else if (
    data?.tonerNiveau !== undefined
  ) {

    toners = [
      {
        description: "Toner",

        niveau:
          toNumber(
            data.tonerNiveau
          ),

        capacite:
          toNumber(
            data.tonerCapacite
          ),
      },
    ];
  }


  // ----------------------------------------------------------
  // BACS
  // ----------------------------------------------------------

  let trays = [];

  if (
    Array.isArray(data?.trays)
  ) {

    trays =
      data.trays
        .map((tray) => ({
          ...tray,

          nom:
            String(
              tray.nom || "Bac principal"
            ).trim(),

          niveau:
            toNumber(
              tray.niveau
            ),

          capacite:
            toNumber(
              tray.capacite
            ),
        }))
        .filter(
          (tray) =>
            tray.niveau !== null &&
            tray.capacite !== null &&
            tray.capacite > 0
        );

  } else if (
    data?.bacNiveau !== undefined
  ) {

    trays = [
      {
        nom: "Bac principal",

        niveau:
          toNumber(
            data.bacNiveau
          ),

        capacite:
          toNumber(
            data.bacCapacite
          ),
      },
    ];
  }


  return {
    toners,
    trays,
  };
}


// ============================================================
// CONSTRUIRE LES NOMS D'ALERTES ATTENDUS
// ============================================================

function construireNomsAlertesAttendus(
  toners,
  trays
) {

  const noms = [];


  // ----------------------------------------------------------
  // ALERTES TONERS
  // ----------------------------------------------------------

  for (
    const toner of toners
  ) {

    const description =
      String(
        toner.description || "Toner"
      ).trim();

    noms.push(
      `${description} faible`
    );
  }


  // ----------------------------------------------------------
  // ALERTES BACS
  // ----------------------------------------------------------

  for (
    const tray of trays
  ) {

    const nom =
      String(
        tray.nom || "Bac principal"
      ).trim();

    noms.push(
      `Papier faible - ${nom}`
    );
  }


  return noms;
}


// ============================================================
// POLLING DE TOUTES LES IMPRIMANTES
// ============================================================

async function pollAllPrinters() {

  console.log("");
  console.log(
    "========================================"
  );

  console.log(
    "[Polling] Début du polling"
  );

  console.log(
    "========================================"
  );


  try {

    // --------------------------------------------------------
    // CONFIGURATION
    // --------------------------------------------------------

    const config =
      await getConfiguration();

    const mode =
      String(
        config.mode || "auto"
      ).toLowerCase();


    console.log(
      `[Polling] Mode : ${mode}`
    );


    // --------------------------------------------------------
    // IMPRIMANTES
    // --------------------------------------------------------

    const [imprimantes] =
      await pool.query(
        `
        SELECT *
        FROM imprimante
        ORDER BY id
        `
      );


    console.log(
      `[Polling] ${imprimantes.length} imprimante(s) trouvée(s)`
    );


    // --------------------------------------------------------
    // PARCOURIR LES IMPRIMANTES
    // --------------------------------------------------------

    for (
      const imp of imprimantes
    ) {

      console.log("");
      console.log(
        "----------------------------------------"
      );

      console.log(
        `[Polling] Imprimante : ${imp.nom}`
      );

      console.log(
        `[Polling] IP : ${imp.adresse_ip}`
      );


      try {

        // ====================================================
        // 1. RÉCUPÉRATION DES DONNÉES
        // ====================================================

        const {
          data,
          statut,
        } =
          await resolveData(
            imp,
            mode
          );


        if (!data) {

          throw new Error(
            "Aucune donnée reçue de l'imprimante"
          );
        }


        // ====================================================
        // 2. NORMALISATION
        // ====================================================

        const {
          toners,
          trays,
        } =
          normaliserDonnees(
            data
          );


        console.log(
          `[Polling] ${toners.length} toners détectés`
        );

        console.log(
          `[Polling] ${trays.length} bacs détectés`
        );


        // ====================================================
        // 3. SOURCE
        // ====================================================

        const source =
          data.source === "SIMULATION" ||
          statut === "SIMULEE"
            ? "SIMULATION"
            : "SNMP";


        // ====================================================
        // 4. ENREGISTRER LES TONERS
        // ====================================================

        const tonersEnregistres =
          await enregistrerToners(
            imp,
            toners,
            source
          );


        // ====================================================
        // 5. ENREGISTRER LES BACS
        // ====================================================

        const traysEnregistres =
          await enregistrerTrays(
            imp,
            trays,
            source
          );


        // ====================================================
        // 6. ENREGISTRER LE COMPTEUR
        // ====================================================

        await enregistrerCompteur(
          imp,
          data.compteurPages,
          source
        );


        // ====================================================
        // 7. MISE À JOUR DU STATUT
        // ====================================================

        await pool.query(
          `
          UPDATE imprimante
          SET
            dernier_statut = ?,
            derniere_verification = NOW()
          WHERE id = ?
          `,
          [
            statut,
            imp.id,
          ]
        );


        // ====================================================
        // 8. VÉRIFICATION ALERTES TONERS
        // ====================================================

        await verifierSeuilsConsommables(
          imp.id,
          toners
        );


        // ====================================================
        // 9. VÉRIFICATION ALERTES BACS
        // ====================================================

        await verifierSeuilPlateau(
          imp.id,
          trays
        );


        // ====================================================
        // 9.5. ALERTES ORPHELINES
        // ====================================================

        const nomsAttendus =
          construireNomsAlertesAttendus(
            toners,
            trays
          );


        await resoudreAlertesOrphelines(
          imp.id,
          nomsAttendus
        );


        // ====================================================
        // 10. LOG FINAL
        // ====================================================

        console.log(
          `[Polling] ${imp.adresse_ip} → ${statut}`
        );

        console.log(
          `[Polling] ${tonersEnregistres} toners enregistrés`
        );

        console.log(
          `[Polling] ${traysEnregistres} bacs enregistrés`
        );

        console.log(
          "----------------------------------------"
        );

      } catch (err) {

        // ====================================================
        // IMPRIMANTE HORS LIGNE
        // ====================================================

        console.error(
          `[Polling] Échec sur ${imp.adresse_ip}:`,
          err.message
        );


        try {

          await pool.query(
            `
            UPDATE imprimante
            SET
              dernier_statut = 'HORS_LIGNE',
              derniere_verification = NOW()
            WHERE id = ?
            `,
            [imp.id]
          );

        } catch (dbError) {

          console.error(
            "[Polling] Impossible de mettre à jour le statut :",
            dbError.message
          );
        }
      }
    }

  } catch (err) {

    console.error(
      "[Polling] Erreur générale :",
      err.message
    );

    throw err;

  } finally {

    console.log("");
    console.log(
      "========================================"
    );

    console.log(
      "[Polling] Fin du polling"
    );

    console.log(
      "========================================"
    );
  }
}


// ============================================================
// DÉMARRER LE JOB AUTOMATIQUE
// ============================================================

function startPollingJob() {

  cron.schedule(
    "*/5 * * * *",
    async () => {

      try {

        await pollAllPrinters();

      } catch (err) {

        console.error(
          "[Polling] Erreur job automatique :",
          err.message
        );
      }
    }
  );


  console.log(
    "Job de polling démarré."
  );

  console.log(
    "Intervalle : toutes les 5 minutes."
  );
}


// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  startPollingJob,
  pollAllPrinters,
  getConfiguration,
};