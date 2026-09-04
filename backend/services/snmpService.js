const snmp = require("net-snmp");

// ============================================================
// UTILITAIRE : WALK SNMP
// ============================================================

function walkAsync(session, oid) {
  return new Promise((resolve, reject) => {
    const results = [];

    session.subtree(
      oid,
      (varbinds) => {
        for (const vb of varbinds) {
          if (snmp.isVarbindError(vb)) {
            console.warn(
              `[SNMP] Varbind error : ${snmp.varbindError(vb)}`
            );
            continue;
          }

          results.push({
            oid: vb.oid,
            value: vb.value,
          });
        }
      },
      (error) => {
        if (error) {
          reject(error);
        } else {
          resolve(results);
        }
      }
    );
  });
}

// ============================================================
// UTILITAIRE : GET SNMP
// ============================================================

function getAsync(session, oids) {
  return new Promise((resolve, reject) => {
    if (!Array.isArray(oids) || oids.length === 0) {
      resolve([]);
      return;
    }

    session.get(oids, (error, varbinds) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(varbinds || []);
    });
  });
}

// ============================================================
// CONVERTIR EN NOMBRE
// ============================================================

function toNumber(value) {
  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

// ============================================================
// RÉCUPÉRER L'INDEX SNMP
// ============================================================

function getTableIndex(oid) {
  const parts = String(oid)
    .split(".")
    .filter(Boolean);

  return parts[parts.length - 1];
}

// ============================================================
// VALIDATION VARBIND
// ============================================================

function isValidVarbind(varbind) {
  return (
    varbind &&
    !snmp.isVarbindError(varbind)
  );
}

// ============================================================
// CALCUL POURCENTAGE
// ============================================================

function calculatePercentage(level, capacity) {
  const niveau = Number(level);
  const capacite = Number(capacity);

  if (
    !Number.isFinite(niveau) ||
    !Number.isFinite(capacite) ||
    capacite <= 0
  ) {
    return null;
  }

  const percentage =
    (niveau / capacite) * 100;

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(percentage)
    )
  );
}

// ============================================================
// ÉTAT DU NIVEAU
// ============================================================

function getEtat(percentage) {
  if (percentage === null) {
    return "Inconnu";
  }

  if (percentage <= 10) {
    return "Faible";
  }

  if (percentage <= 30) {
    return "Moyen";
  }

  return "OK";
}

// ============================================================
// INTERROGER UNE IMPRIMANTE PHYSIQUE
// ============================================================

async function pollPrinter(
  ip,
  community = "public"
) {
  if (!ip) {
    throw new Error(
      "Adresse IP imprimante manquante"
    );
  }

  console.log(
    `[SNMP] Interrogation de ${ip}`
  );

  const session = snmp.createSession(
    ip,
    community,
    {
      version: snmp.Version2c,
      timeout: 5000,
      retries: 1,
      transport: "udp4",
    }
  );

  try {
    // ========================================================
    // 1. IDENTIFICATION
    // ========================================================

    const systemDescription =
      await getAsync(
        session,
        [
          "1.3.6.1.2.1.1.1.0",
        ]
      );

    const systemName =
      await getAsync(
        session,
        [
          "1.3.6.1.2.1.1.5.0",
        ]
      );

    const description =
      isValidVarbind(
        systemDescription[0]
      )
        ? String(
            systemDescription[0].value
          )
        : null;

    const nom =
      isValidVarbind(
        systemName[0]
      )
        ? String(
            systemName[0].value
          )
        : null;

    // ========================================================
    // 2. CONSOMMABLES
    // ========================================================

    console.log(
      `[SNMP] Lecture des consommables ${ip}`
    );

    const tonerDescriptionRows =
      await walkAsync(
        session,
        "1.3.6.1.2.1.43.11.1.1.6"
      );

    const tonerDescriptions =
      tonerDescriptionRows.filter(
        (item) => {
          const text =
            String(
              item.value || ""
            ).trim();

          return (
            /toner/i.test(text) &&
            !/waste/i.test(text)
          );
        }
      );

    const toners = [];

    for (
      const toner
      of tonerDescriptions
    ) {
      const index =
        getTableIndex(
          toner.oid
        );

      const levelOid =
        `1.3.6.1.2.1.43.11.1.1.9.1.${index}`;

      const capacityOid =
        `1.3.6.1.2.1.43.11.1.1.8.1.${index}`;

      const values =
        await getAsync(
          session,
          [
            levelOid,
            capacityOid,
          ]
        );

      const niveau =
        isValidVarbind(values[0])
          ? toNumber(
              values[0].value
            )
          : null;

      const capacite =
        isValidVarbind(values[1])
          ? toNumber(
              values[1].value
            )
          : null;

      if (
        niveau === null ||
        capacite === null ||
        capacite <= 0
      ) {
        console.warn(
          `[SNMP] Toner invalide : ${toner.value}`
        );

        continue;
      }

      const pourcentage =
        calculatePercentage(
          niveau,
          capacite
        );

      if (pourcentage === null) {
        continue;
      }

      toners.push({
        index,

        description:
          String(
            toner.value
          ).trim(),

        niveau,

        capacite,

        pourcentage,

        etat:
          getEtat(
            pourcentage
          ),
      });
    }

    // ========================================================
    // 3. BACS PAPIER
    // ========================================================

    console.log(
      `[SNMP] Lecture des bacs papier ${ip}`
    );

    const trayDescriptionRows =
      await walkAsync(
        session,
        "1.3.6.1.2.1.43.8.2.1.13"
      );

    const trays = [];

    for (
      const tray
      of trayDescriptionRows
    ) {
      const nomTray =
        String(
          tray.value || ""
        ).trim();

      if (!nomTray) {
        continue;
      }

      const index =
        getTableIndex(
          tray.oid
        );

      const levelOid =
        `1.3.6.1.2.1.43.8.2.1.10.1.${index}`;

      const capacityOid =
        `1.3.6.1.2.1.43.8.2.1.9.1.${index}`;

      const values =
        await getAsync(
          session,
          [
            levelOid,
            capacityOid,
          ]
        );

      const niveau =
        isValidVarbind(values[0])
          ? toNumber(
              values[0].value
            )
          : null;

      const capacite =
        isValidVarbind(values[1])
          ? toNumber(
              values[1].value
            )
          : null;

      if (
        niveau === null ||
        capacite === null ||
        capacite <= 0
      ) {
        console.warn(
          `[SNMP] Bac invalide : ${nomTray}`
        );

        continue;
      }

      const pourcentage =
        calculatePercentage(
          niveau,
          capacite
        );

      if (pourcentage === null) {
        continue;
      }

      trays.push({
        index,

        nom: nomTray,

        niveau,

        capacite,

        pourcentage,

        etat:
          getEtat(
            pourcentage
          ),
      });

      console.log(
        `[Bac] ${nomTray} : ${pourcentage}%`
      );
    }

    // ========================================================
    // 4. COMPTEUR
    // ========================================================

    console.log(
      `[SNMP] Lecture du compteur ${ip}`
    );

    const compteurOid =
      "1.3.6.1.2.1.43.10.2.1.4.1.1";

    const compteurVarbinds =
      await getAsync(
        session,
        [
          compteurOid,
        ]
      );

    let compteurPages = null;

    if (
      isValidVarbind(
        compteurVarbinds[0]
      )
    ) {
      compteurPages =
        toNumber(
          compteurVarbinds[0].value
        );
    }

    if (compteurPages === null) {
      console.warn(
        `[SNMP] Compteur indisponible pour ${ip}`
      );
    } else {
      console.log(
        `[Compteur] ${compteurPages} pages (SNMP)`
      );
    }

    // ========================================================
    // 5. VALIDATION
    // ========================================================

    if (
      toners.length === 0 &&
      trays.length === 0 &&
      compteurPages === null
    ) {
      throw new Error(
        "Aucune donnée exploitable retournée par SNMP"
      );
    }

    // ========================================================
    // 6. RESULTAT
    // ========================================================

    const result = {
      source: "SNMP",

      ip,

      nom,

      description,

      toners,

      trays,

      compteurPages,
    };

    console.log(
      `[SNMP] ${ip} → connexion réussie`
    );

    console.log(
      `[SNMP] Toners : ${toners.length}`
    );

    console.log(
      `[SNMP] Bacs : ${trays.length}`
    );

    console.log(
      `[SNMP] Compteur : ${
        compteurPages ??
        "indisponible"
      }`
    );

    return result;

  } catch (error) {

    console.error(
      `[SNMP] Échec ${ip} :`,
      error.message
    );

    throw error;

  } finally {

    try {
      session.close();
    } catch (error) {
      // Rien à faire
    }
  }
}

// ============================================================
// TEST SNMP
// ============================================================

async function testPrinter(
  ip,
  community = "public"
) {
  try {

    const data =
      await pollPrinter(
        ip,
        community
      );

    return {
      success: true,
      data,
    };

  } catch (error) {

    return {
      success: false,

      message:
        error.message,
    };
  }
}

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  pollPrinter,
  testPrinter,
};
