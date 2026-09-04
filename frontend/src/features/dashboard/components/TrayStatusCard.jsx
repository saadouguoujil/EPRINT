export default function TrayStatusCard({ data }) {
  // ==========================================================
  // NORMALISATION
  // ==========================================================

  const plateaux = Array.isArray(data)
    ? data
    : Array.isArray(data?.plateaux)
    ? data.plateaux
    : [];

  console.log("=== TRAY STATUS CARD ===");
  console.log("data reçue :", data);
  console.log(
    "nombre de plateaux :",
    plateaux.length
  );

  // ==========================================================
  // UNIQUEMENT SNMP
  // ==========================================================

  const plateauxSNMP = plateaux.filter(
    (plateau) =>
      String(
        plateau?.source || ""
      ).toUpperCase() === "SNMP"
  );

  console.log(
    "plateaux SNMP :",
    plateauxSNMP
  );

  // ==========================================================
  // DERNIER RELEVÉ PAR IMPRIMANTE + BAC
  // ==========================================================

  const derniersPlateaux =
    new Map();

  for (const plateau of plateauxSNMP) {
    if (
      plateau?.imprimante_id == null ||
      !plateau?.nom
    ) {
      continue;
    }

    const date = new Date(
      plateau?.releve_a || 0
    );

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      continue;
    }

    const key =
      `${plateau.imprimante_id}-${String(
        plateau.nom
      ).trim()}`;

    const precedent =
      derniersPlateaux.get(key);

    if (
      !precedent ||
      date > precedent.date
    ) {
      derniersPlateaux.set(
        key,
        {
          ...plateau,
          date,
        }
      );
    }
  }

  // ==========================================================
  // CONVERSION EN TABLEAU
  // ==========================================================

  const derniers =
    Array.from(
      derniersPlateaux.values()
    );

  // ==========================================================
  // ORDRE DES BACS
  // ==========================================================

  const ordreBacs = [
    "Tray 1",
    "Tray 2",
    "Tray 3",
    "Bypass Tray",
    "Bac principal",
  ];

  derniers.sort((a, b) => {
    const indexA =
      ordreBacs.indexOf(
        String(a?.nom || "")
      );

    const indexB =
      ordreBacs.indexOf(
        String(b?.nom || "")
      );

    const positionA =
      indexA === -1
        ? 999
        : indexA;

    const positionB =
      indexB === -1
        ? 999
        : indexB;

    if (
      positionA !== positionB
    ) {
      return (
        positionA -
        positionB
      );
    }

    return String(
      a?.nom || ""
    ).localeCompare(
      String(
        b?.nom || ""
      )
    );
  });

  // ==========================================================
  // DEBUG FINAL
  // ==========================================================

  console.log(
    "=== DERNIERS PLATEAUX SNMP ==="
  );

  console.table(
    derniers.map(
      (plateau) => ({
        imprimante:
          plateau?.imprimante_nom,

        bac:
          plateau?.nom,

        pourcentage:
          plateau?.pourcentage_qte,

        etat:
          plateau?.etat,

        source:
          plateau?.source,

        date:
          plateau?.releve_a,
      })
    )
  );

  console.log(
    "=== FIN TRAY STATUS CARD ==="
  );

  // ==========================================================
  // POURCENTAGE
  // ==========================================================

  function getPercentage(
    plateau
  ) {
    const value =
      Number(
        plateau?.pourcentage_qte
      );

    if (
      !Number.isFinite(value)
    ) {
      return 0;
    }

    return Math.max(
      0,
      Math.min(
        100,
        Math.round(value)
      )
    );
  }

  // ==========================================================
  // COULEUR BARRE
  // ==========================================================

  function getBarColor(
    percentage
  ) {
    if (percentage <= 10) {
      return "bg-red-500";
    }

    if (percentage <= 30) {
      return "bg-amber-500";
    }

    return "bg-green-500";
  }

  // ==========================================================
  // COULEUR TEXTE
  // ==========================================================

  function getTextColor(
    percentage
  ) {
    if (percentage <= 10) {
      return "text-red-600";
    }

    if (percentage <= 30) {
      return "text-amber-600";
    }

    return "text-green-600";
  }

  // ==========================================================
  // DATE
  // ==========================================================

  function formatDate(
    dateValue
  ) {
    if (!dateValue) {
      return "";
    }

    const date =
      new Date(dateValue);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "";
    }

    return date.toLocaleString(
      "fr-FR",
      {
        day: "2-digit",
        month: "2-digit",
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

      <h2 className="text-lg font-semibold text-gray-900">
        Plateaux papier
      </h2>

      <p className="text-sm text-gray-500 mt-1 mb-5">
        Dernier état des bacs papier par SNMP
      </p>

      {derniers.length === 0 ? (

        <div className="py-6">
          <p className="text-sm text-gray-500">
            Aucun relevé SNMP disponible.
          </p>
        </div>

      ) : (

        <div className="space-y-5">

          {derniers.map(
            (
              plateau,
              index
            ) => {

              const percentage =
                getPercentage(
                  plateau
                );

              const barColor =
                getBarColor(
                  percentage
                );

              const textColor =
                getTextColor(
                  percentage
                );

              return (
                <div
                  key={
                    plateau?.id ||
                    `${plateau?.imprimante_id}-${plateau?.nom}`
                  }
                >

                  {/* NOM + POURCENTAGE */}

                  <div className="flex items-center justify-between mb-2">

                    <div>

                      <p className="text-sm font-medium text-gray-900">
                        {plateau?.nom ||
                          `Plateau ${
                            index + 1
                          }`}
                      </p>

                      <p className="text-xs text-gray-500">
                        {plateau?.imprimante_nom ||
                          `Imprimante ${
                            plateau?.imprimante_id ||
                            ""
                          }`}
                      </p>

                    </div>

                    <span
                      className={`text-sm font-semibold ${textColor}`}
                    >
                      {percentage}%
                    </span>

                  </div>

                  {/* BARRE */}

                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">

                    <div
                      className={`
                        h-full
                        rounded-full
                        transition-all
                        duration-500
                        ${barColor}
                      `}
                      style={{
                        width:
                          `${percentage}%`,
                      }}
                    />

                  </div>

                  {/* INFORMATIONS */}

                  <div className="flex items-center justify-between mt-1.5">

                    <span
                      className={`text-xs font-medium ${textColor}`}
                    >
                      {plateau?.etat ||
                        "État inconnu"}
                    </span>

                    <div className="flex items-center gap-2">

                      <span className="text-xs font-medium text-blue-600">
                        SNMP
                      </span>

                      <span className="text-xs text-gray-400">
                        {formatDate(
                          plateau?.releve_a
                        )}
                      </span>

                    </div>

                  </div>

                </div>
              );
            }
          )}

        </div>
      )}

    </div>
  );
}
