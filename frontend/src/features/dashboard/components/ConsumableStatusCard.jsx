export default function ConsumableStatusCard({ data }) {
  // ==========================================================
  // NORMALISATION DES DONNÉES
  // ==========================================================

  const consommables = Array.isArray(data)
    ? data
    : Array.isArray(data?.consommables)
    ? data.consommables
    : [];

  // ==========================================================
  // GARDER UNIQUEMENT LE DERNIER RELEVÉ DE CHAQUE TONER
  // ==========================================================

  const derniersToners = new Map();

  for (const item of consommables) {
    if (!item?.composant) {
      continue;
    }

    const composant = String(item.composant).trim();

    // On ne garde que les toners couleur
    if (
      ![
        "Toner (Black)",
        "Toner (Cyan)",
        "Toner (Magenta)",
        "Toner (Yellow)",
      ].includes(composant)
    ) {
      continue;
    }

    const date = new Date(item?.releve_a || 0);

    const precedent = derniersToners.get(composant);

    if (
      !precedent ||
      date > precedent.date
    ) {
      derniersToners.set(composant, {
        ...item,
        date,
      });
    }
  }

  // ==========================================================
  // ORDRE DES TONERS
  // ==========================================================

  const ordreToners = [
    "Toner (Black)",
    "Toner (Cyan)",
    "Toner (Magenta)",
    "Toner (Yellow)",
  ];

  const toners = ordreToners
    .map((nom) => derniersToners.get(nom))
    .filter(Boolean);

  // ==========================================================
  // COULEURS D'AFFICHAGE
  // ==========================================================

  function getBarColor(composant, percentage) {
    if (percentage < 15) {
      return "bg-red-500";
    }

    if (percentage < 30) {
      return "bg-amber-500";
    }

    switch (composant) {
      case "Toner (Black)":
        return "bg-gray-900";

      case "Toner (Cyan)":
        return "bg-cyan-500";

      case "Toner (Magenta)":
        return "bg-pink-500";

      case "Toner (Yellow)":
        return "bg-yellow-400";

      default:
        return "bg-green-500";
    }
  }

  // ==========================================================
  // NOM COURT
  // ==========================================================

  function getNomCourt(composant) {
    switch (composant) {
      case "Toner (Black)":
        return "Noir";

      case "Toner (Cyan)":
        return "Cyan";

      case "Toner (Magenta)":
        return "Magenta";

      case "Toner (Yellow)":
        return "Jaune";

      default:
        return composant || "Consommable";
    }
  }

  // ==========================================================
  // FORMAT DATE
  // ==========================================================

  function formatDate(dateValue) {
    if (!dateValue) {
      return "";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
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
        Consommables
      </h2>

      <p className="text-sm text-gray-500 mt-1 mb-5">
        Dernier niveau des toners
      </p>

      {/* ==================================================== */}
      {/* AUCUNE DONNÉE */}
      {/* ==================================================== */}

      {toners.length === 0 ? (
        <div className="py-6">
          <p className="text-sm text-gray-500">
            Aucun consommable disponible.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {toners.map((item) => {
            const rawValue = Number(
              item?.vie_restante
            );

            const percentage = Math.max(
              0,
              Math.min(
                100,
                Number.isFinite(rawValue)
                  ? rawValue
                  : 0
              )
            );

            const barColor = getBarColor(
              item.composant,
              percentage
            );

            return (
              <div
                key={`${item.imprimante_id}-${item.composant}`}
              >
                {/* ---------------------------------------- */}
                {/* NOM + POURCENTAGE */}
                {/* ---------------------------------------- */}

                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {/* Pastille couleur */}
                    <span
                      className={`w-3 h-3 rounded-full ${barColor}`}
                    />

                    <span className="text-sm font-medium text-gray-800">
                      {getNomCourt(
                        item.composant
                      )}
                    </span>
                  </div>

                  <span
                    className={
                      percentage < 15
                        ? "text-sm font-semibold text-red-600"
                        : percentage < 30
                        ? "text-sm font-semibold text-amber-600"
                        : "text-sm font-semibold text-gray-700"
                    }
                  >
                    {percentage}%
                  </span>
                </div>

                {/* ---------------------------------------- */}
                {/* BARRE */}
                {/* ---------------------------------------- */}

                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>

                {/* ---------------------------------------- */}
                {/* INFORMATIONS */}
                {/* ---------------------------------------- */}

                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-xs text-gray-400">
                    {item.etat || "État inconnu"}
                  </span>

                  <span className="text-xs text-gray-400">
                    {formatDate(item.releve_a)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}