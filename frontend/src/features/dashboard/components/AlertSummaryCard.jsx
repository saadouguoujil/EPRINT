export default function AlertSummaryCard({
alertes = [],
overview = null,
}) {
const liste = Array.isArray(alertes) ? alertes : [];

// Toutes les alertes reçues par cette page sont normalement
// des alertes ACTIVE venant de /alertes.
const total = liste.filter(
(alerte) =>
String(alerte?.statut || "").toUpperCase() === "ACTIVE"
).length;

// Une alerte est considérée comme critique lorsque son niveau
// est explicitement critique OU lorsque la description indique
// un niveau de 15% ou moins.
const critiques = liste.filter((alerte) => {
const niveau = String(
alerte?.niveau ||
alerte?.severite ||
""
).toLowerCase();

if (
  niveau.includes("crit")
) {
  return true;
}

const description = String(
  alerte?.description || ""
);

const match = description.match(
  /(\d+)\s*%/
);

if (!match) {
  return false;
}

const pourcentage = Number(match[1]);

return pourcentage <= 15;

}).length;

return (
<div className="bg-white border border-gray-200 rounded-xl p-6">
<div className="flex items-center justify-between">
<div>
<p className="text-sm text-gray-500">
Résumé des alertes
</p>

      <h2 className="text-2xl font-bold text-gray-900 mt-1">
        {total}
      </h2>

      <p className="text-sm text-gray-500 mt-1">
        alerte(s) active(s)
      </p>
    </div>

    <div className="text-right">
      <p className="text-sm text-gray-500">
        Critiques
      </p>

      <p className="text-2xl font-bold text-red-600 mt-1">
        {critiques}
      </p>
    </div>
  </div>

  {overview && (
    <div className="mt-5 pt-4 border-t border-gray-100">
      <p className="text-xs text-gray-400">
        Vue générale du système
      </p>
    </div>
  )}
</div>

);
}