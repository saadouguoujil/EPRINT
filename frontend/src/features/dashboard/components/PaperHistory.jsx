export default function PaperHistory({ data }) {
  // ==========================================================
  // NORMALISATION DES DONNÉES
  // ==========================================================

  const historique = Array.isArray(data)
    ? data
    : [];

  // ==========================================================
  // TRI DU PLUS RÉCENT AU PLUS ANCIEN
  // ==========================================================

  const historiqueTrie = [...historique].sort((a, b) => {
    const dateA = new Date(
      a?.releve_a || 0
    ).getTime();

    const dateB = new Date(
      b?.releve_a || 0
    ).getTime();

    return dateB - dateA;
  });

  // ==========================================================
  // LIMITATION DE L'AFFICHAGE
  // ==========================================================

  const historiqueAffiche = historiqueTrie.slice(0, 8);

  // ==========================================================
  // NOM DU PLATEAU
  // ==========================================================

  function getPlateauName(item) {
    return (
      item?.nom ||
      item?.plateau ||
      item?.composant ||
      "Plateau papier"
    );
  }

  // ==========================================================
  // VALEUR NUMÉRIQUE DU NIVEAU
  // ==========================================================

  function getPercentage(item) {
    const value = Number(
      item?.pourcentage_qte ??
      item?.quantite ??
      item?.niveau
    );

    if (!Number.isFinite(value)) {
      return null;
    }

    return Math.max(
      0,
      Math.min(100, value)
    );
  }

  // ==========================================================
  // ÉTAT
  // ==========================================================

  function getEtat(item) {
    if (item?.etat) {
      return String(item.etat);
    }

    const percentage = getPercentage(item);

    if (percentage === null) {
      return "État inconnu";
    }

    if (percentage <= 0) {
      return "Vide";
    }

    if (percentage < 15) {
      return "Faible";
    }

    if (percentage < 30) {
      return "Attention";
    }

    return "OK";
  }

  // ==========================================================
  // COULEUR DE L'ÉTAT
  // ==========================================================

  function getEtatClass(item) {
    const percentage = getPercentage(item);

    if (percentage !== null) {
      if (percentage <= 0) {
        return "text-red-600";
      }

      if (percentage < 15) {
        return "text-red-600";
      }

      if (percentage < 30) {
        return "text-amber-600";
      }

      return "text-green-600";
    }

    const etat = String(
      item?.etat || ""
    ).toUpperCase();

    if (
      etat.includes("VIDE") ||
      etat.includes("EMPTY")
    ) {
      return "text-red-600";
    }

    if (
      etat.includes("FAIBLE") ||
      etat.includes("LOW")
    ) {
      return "text-amber-600";
    }

    if (
      etat.includes("OK") ||
      etat.includes("NORMAL")
    ) {
      return "text-green-600";
    }

    return "text-gray-600";
  }

  // ==========================================================
  // FORMAT DATE
  // ==========================================================

  function formatDate(dateValue) {
    if (!dateValue) {
      return "Date inconnue";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date inconnue";
    }

    return date.toLocaleString(
      "fr-FR",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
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

      <div className="flex items-center justify-between mb-5">

        <div>

          <h2 className="text-lg font-semibold text-gray-900">
            Historique papier
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Évolution des plateaux
          </p>

        </div>

        <span className="text-sm text-gray-500">
          {historique.length} relevé(s)
        </span>

      </div>

      {/* ==================================================== */}
      {/* AUCUNE DONNÉE */}
      {/* ==================================================== */}

      {historique.length === 0 ? (

        <div className="py-8 text-center">

          <p className="text-sm text-gray-500">
            Aucun historique papier disponible.
          </p>

        </div>

      ) : (

        <div className="space-y-3">

          {historiqueAffiche.map(
            (item, index) => {

              const nom =
                getPlateauName(item);

              const percentage =
                getPercentage(item);

              const etat =
                getEtat(item);

              const etatClass =
                getEtatClass(item);

              return (
                <div
                  key={
                    item?.id ??
                    `${item?.imprimante_id}-${item?.releve_a}-${nom}-${index}`
                  }
                  className="
                    border
                    border-gray-100
                    rounded-lg
                    p-4
                  "
                >

                  {/* -------------------------------------- */}
                  {/* NOM + VALEUR */}
                  {/* -------------------------------------- */}

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-sm font-medium text-gray-900">
                        {nom}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {item?.imprimante_nom ||
                          `Imprimante ${
                            item?.imprimante_id || ""
                          }`}
                      </p>

                    </div>

                    <div className="text-right">

                      {percentage !== null && (
                        <p
                          className={`
                            text-sm
                            font-semibold
                            ${etatClass}
                          `}
                        >
                          {percentage}%
                        </p>
                      )}

                      <p
                        className={`
                          text-xs
                          font-medium
                          ${etatClass}
                        `}
                      >
                        {etat}
                      </p>

                    </div>

                  </div>

                  {/* -------------------------------------- */}
                  {/* BARRE DE NIVEAU */}
                  {/* -------------------------------------- */}

                  {percentage !== null && (
                    <div
                      className="
                        w-full
                        h-2
                        bg-gray-100
                        rounded-full
                        overflow-hidden
                        mt-3
                      "
                    >

                      <div
                        className={`
                          h-full
                          rounded-full
                          transition-all
                          duration-500
                          ${
                            percentage <= 0
                              ? "bg-red-500"
                              : percentage < 15
                              ? "bg-red-500"
                              : percentage < 30
                              ? "bg-amber-500"
                              : "bg-green-500"
                          }
                        `}
                        style={{
                          width: `${percentage}%`,
                        }}
                      />

                    </div>
                  )}

                  {/* -------------------------------------- */}
                  {/* DATE + SOURCE */}
                  {/* -------------------------------------- */}

                  <div className="flex items-center justify-between mt-2">

                    <span className="text-xs text-gray-400">
                      {formatDate(
                        item?.releve_a
                      )}
                    </span>

                    <span className="text-xs text-blue-600 font-medium">
                      {item?.source || "SNMP"}
                    </span>

                  </div>

                </div>
              );
            }
          )}

        </div>
      )}

      {/* ==================================================== */}
      {/* INFORMATION SUR LA LIMITE */}
      {/* ==================================================== */}

      {historique.length > 8 && (
        <p className="text-xs text-gray-400 mt-4 text-center">
          Affichage des 8 derniers relevés sur{" "}
          {historique.length}.
        </p>
      )}

    </div>
  );
}
