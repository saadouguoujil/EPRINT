export default function TonerHistory({ data }) {
// ==========================================================
// NORMALISATION DES DONNÉES
// ==========================================================

const consommables = Array.isArray(data)
? data
: Array.isArray(data?.consommables)
? data.consommables
: [];

// ==========================================================
// GARDER UNIQUEMENT LES TONERS
// ==========================================================

const toners = consommables.filter((item) => {
const composant = String(item?.composant || "").trim();

return /^Toner \([^)]+\)$/i.test(composant);


});

// ==========================================================
// GARDER UNIQUEMENT LES RELEVÉS SNMP
// ==========================================================

const tonersSNMP = toners.filter((item) => {
return (
String(item?.source || "").trim().toUpperCase() ===
"SNMP"
);
});

// ==========================================================
// NOM DU TONER
// ==========================================================

function getTonerName(composant) {
const value = String(composant || "");

const match = value.match(
  /^Toner\s*\(([^)]+)\)$/i
);

if (!match) {
  return value;
}

const color = match[1]
  .trim()
  .toLowerCase();

const noms = {
  black: "Noir",
  cyan: "Cyan",
  magenta: "Magenta",
  yellow: "Jaune",
  noir: "Noir",
  jaune: "Jaune",
};

return noms[color] || match[1];


}

// ==========================================================
// COULEUR VISUELLE
// ==========================================================

function getTonerColor(composant) {
const value = String(composant || "")
.toLowerCase();

if (
  value.includes("black") ||
  value.includes("noir")
) {
  return "bg-gray-900";
}

if (value.includes("cyan")) {
  return "bg-cyan-500";
}

if (value.includes("magenta")) {
  return "bg-pink-500";
}

if (
  value.includes("yellow") ||
  value.includes("jaune")
) {
  return "bg-yellow-400";
}

return "bg-gray-400";


}

// ==========================================================
// POURCENTAGE
// ==========================================================

function getPercentage(item) {
const value = Number(item?.vie_restante);

if (!Number.isFinite(value)) {
  return 0;
}

return Math.max(
  0,
  Math.min(100, value)
);


}

// ==========================================================
// COULEUR DE L'ÉTAT
// ==========================================================

function getStatusClass(percentage) {
if (percentage < 15) {
return "text-red-600";
}

if (percentage < 30) {
  return "text-amber-600";
}

return "text-green-600";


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
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});


}

// ==========================================================
// TRI DU PLUS RÉCENT AU PLUS ANCIEN
// ==========================================================

const historique = [...tonersSNMP].sort(
(a, b) => {
const dateA = new Date(
a?.releve_a || 0
).getTime();

  const dateB = new Date(
    b?.releve_a || 0
  ).getTime();

  return dateB - dateA;
}


);

// ==========================================================
// LIMITATION DE L'AFFICHAGE
//
// 12 lignes = environ 3 cycles SNMP
// si 4 toners sont relevés par cycle.
// ==========================================================

const historiqueAffiche = historique.slice(
0,
12
);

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
        Historique des toners
      </h2>

      <p className="text-sm text-gray-500 mt-1">
        Évolution des niveaux relevés par SNMP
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
        Aucun relevé SNMP de toner disponible.
      </p>

    </div>

  ) : (

    <div className="space-y-3">

      {historiqueAffiche.map(
        (toner, index) => {

          const percentage =
            getPercentage(toner);

          const tonerName =
            getTonerName(
              toner?.composant
            );

          const colorClass =
            getTonerColor(
              toner?.composant
            );

          const statusClass =
            getStatusClass(
              percentage
            );

          return (
            <div
              key={
                toner?.id ||
                `${toner?.imprimante_id}-${toner?.composant}-${toner?.releve_a}-${index}`
              }
              className="
                border
                border-gray-100
                rounded-lg
                p-4
              "
            >

              {/* -------------------------------------- */}
              {/* EN-TÊTE */}
              {/* -------------------------------------- */}

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-3">

                  <div
                    className={`
                      w-3
                      h-3
                      rounded-full
                      ${colorClass}
                    `}
                  />

                  <div>

                    <p className="text-sm font-medium text-gray-900">
                      {tonerName}
                    </p>

                    <p className="text-xs text-gray-500">
                      {toner?.imprimante_nom ||
                        `Imprimante ${
                          toner?.imprimante_id ||
                          ""
                        }`}
                    </p>

                  </div>

                </div>

                <span
                  className={`
                    text-sm
                    font-semibold
                    ${statusClass}
                  `}
                >
                  {percentage}%
                </span>

              </div>

              {/* -------------------------------------- */}
              {/* BARRE */}
              {/* -------------------------------------- */}

              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-3">

                <div
                  className={`
                    h-full
                    rounded-full
                    ${colorClass}
                  `}
                  style={{
                    width: `${percentage}%`,
                  }}
                />

              </div>

              {/* -------------------------------------- */}
              {/* INFORMATIONS */}
              {/* -------------------------------------- */}

              <div className="flex items-center justify-between mt-2">

                <span
                  className={`
                    text-xs
                    font-medium
                    ${statusClass}
                  `}
                >
                  {toner?.etat ||
                    "État inconnu"}
                </span>

                <div className="flex items-center gap-2">

                  <span className="text-xs text-blue-600 font-medium">
                    SNMP
                  </span>

                  <span className="text-xs text-gray-400">
                    {formatDate(
                      toner?.releve_a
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

  {/* ==================================================== */}
  {/* INFORMATION SUR LA LIMITE */}
  {/* ==================================================== */}

  {historique.length > 12 && (
    <p className="text-xs text-gray-400 mt-4 text-center">
      Affichage des 12 derniers relevés sur{" "}
      {historique.length}.
    </p>
  )}

</div>


);
}