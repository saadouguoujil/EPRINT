export default function PrintStatusCard({ data }) {
  // ==========================================================
  // NORMALISATION DES DONNÉES
  // ==========================================================

  const impressions = Array.isArray(data)
    ? data
    : [];

  // ==========================================================
  // DEBUG
  // ==========================================================

  console.log("=== PRINT STATUS CARD ===");
  console.log("data reçue :", impressions);
  console.log("nombre impressions :", impressions.length);

  // ==========================================================
  // GARDER UNIQUEMENT LES RELEVÉS SNMP
  // ==========================================================

  const impressionsSNMP = impressions.filter((item) => {
    return (
      String(item?.source || "").toUpperCase() === "SNMP"
    );
  });

  console.log(
    "nombre impressions SNMP :",
    impressionsSNMP.length
  );

  console.log(
    "première donnée SNMP :",
    impressionsSNMP[0]
  );

  console.log(
    "dernière donnée SNMP :",
    impressionsSNMP[impressionsSNMP.length - 1]
  );

  // ==========================================================
  // DERNIER COMPTEUR DE CHAQUE IMPRIMANTE
  // ==========================================================

  const dernierCompteurParImprimante = new Map();

  for (const item of impressionsSNMP) {
    // --------------------------------------------------------
    // Vérification imprimante
    // --------------------------------------------------------

    if (item?.imprimante_id == null) {
      continue;
    }

    // --------------------------------------------------------
    // Vérification compteur
    // --------------------------------------------------------

    const compteur = Number(item?.nbr_pages);

    if (!Number.isFinite(compteur)) {
      console.warn(
        "[PrintStatusCard] Compteur invalide :",
        item
      );

      continue;
    }

    // --------------------------------------------------------
    // Vérification date
    // --------------------------------------------------------

    const date = new Date(
      item?.date_impr || 0
    );

    if (Number.isNaN(date.getTime())) {
      console.warn(
        "[PrintStatusCard] Date invalide :",
        item
      );

      continue;
    }

    // --------------------------------------------------------
    // Identifiant imprimante
    // --------------------------------------------------------

    const imprimanteId = item.imprimante_id;

    // --------------------------------------------------------
    // Rechercher le relevé précédent
    // --------------------------------------------------------

    const precedent =
      dernierCompteurParImprimante.get(
        imprimanteId
      );

    // --------------------------------------------------------
    // Garder uniquement le relevé le plus récent
    // --------------------------------------------------------

    if (
      !precedent ||
      date > precedent.date
    ) {
      dernierCompteurParImprimante.set(
        imprimanteId,
        {
          compteur,
          date,
          source: "SNMP",
          imprimante_nom:
            item?.imprimante_nom,
          adresse_ip:
            item?.adresse_ip,
        }
      );
    }
  }

  // ==========================================================
  // DEBUG DU DERNIER COMPTEUR
  // ==========================================================

  console.log(
    "=== DERNIERS COMPTEURS SNMP ==="
  );

  console.table(
    Array.from(
      dernierCompteurParImprimante.entries()
    ).map(
      ([imprimanteId, item]) => ({
        imprimanteId,
        imprimante:
          item.imprimante_nom,
        compteur:
          item.compteur,
        source:
          item.source,
        date:
          item.date.toISOString(),
        ip:
          item.adresse_ip,
      })
    )
  );

  // ==========================================================
  // TOTAL DES COMPTEURS RÉELS
  // ==========================================================

  const total = Array.from(
    dernierCompteurParImprimante.values()
  ).reduce(
    (sum, item) => sum + item.compteur,
    0
  );

  console.log(
    "COMPTEUR TOTAL PRINT STATUS :",
    total
  );

  // ==========================================================
  // NOMBRE D'IMPRIMANTES
  // ==========================================================

  const nombreImprimantes =
    dernierCompteurParImprimante.size;

  // ==========================================================
  // FORMATAGE DU NOMBRE
  // ==========================================================

  function formatNumber(value) {
    return Number(value).toLocaleString(
      "fr-FR"
    );
  }

  // ==========================================================
  // FORMATAGE DE LA DATE
  // ==========================================================

  function formatDate(date) {
    if (!date) {
      return "";
    }

    const value =
      date instanceof Date
        ? date
        : new Date(date);

    if (
      Number.isNaN(
        value.getTime()
      )
    ) {
      return "";
    }

    return value.toLocaleString(
      "fr-FR",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  }

  // ==========================================================
  // AFFICHAGE
  // ==========================================================

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">

      {/* ==================================================== */}
      {/* TITRE */}
      {/* ==================================================== */}

      <h2 className="text-lg font-semibold text-gray-900">
        Impressions
      </h2>

      <p className="text-sm text-gray-500 mt-1">
        Compteur réel des imprimantes
      </p>

      {/* ==================================================== */}
      {/* AUCUNE DONNÉE */}
      {/* ==================================================== */}

      {nombreImprimantes === 0 ? (
        <div className="mt-6">
          <p className="text-sm text-gray-500">
            Aucun relevé SNMP disponible.
          </p>
        </div>
      ) : (
        <>
          {/* ================================================= */}
          {/* COMPTEUR TOTAL */}
          {/* ================================================= */}

          <div className="mt-6">

            <p className="text-3xl font-bold text-gray-900">
              {formatNumber(total)}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              pages au compteur
            </p>

          </div>

          {/* ================================================= */}
          {/* DÉTAIL PAR IMPRIMANTE */}
          {/* ================================================= */}

          <div className="mt-5 space-y-3">

            {Array.from(
              dernierCompteurParImprimante.entries()
            ).map(
              ([imprimanteId, item]) => (
                <div
                  key={imprimanteId}
                  className="
                    flex
                    items-center
                    justify-between
                    border-t
                    border-gray-100
                    pt-3
                  "
                >

                  {/* ---------------------------------------- */}
                  {/* INFORMATIONS IMPRIMANTE */}
                  {/* ---------------------------------------- */}

                  <div>

                    <p className="text-sm font-medium text-gray-800">
                      {item.imprimante_nom ||
                        `Imprimante ${imprimanteId}`}
                    </p>

                    <p className="text-xs text-green-600 font-medium">
                      Donnée réelle SNMP
                    </p>

                    {item.adresse_ip && (
                      <p className="text-xs text-gray-400">
                        {item.adresse_ip}
                      </p>
                    )}

                    <p className="text-xs text-gray-400">
                      Relevé :{" "}
                      {formatDate(item.date)}
                    </p>

                  </div>

                  {/* ---------------------------------------- */}
                  {/* COMPTEUR */}
                  {/* ---------------------------------------- */}

                  <p className="text-sm font-semibold text-gray-900">
                    {formatNumber(item.compteur)}{" "}
                    pages
                  </p>

                </div>
              )
            )}

          </div>
        </>
      )}

    </div>
  );
}
