export default function AlertsSection({ alertes = [] }) {
const liste = Array.isArray(alertes) ? alertes : [];

return (
<div className="bg-white border border-gray-200 rounded-xl p-6">
<h2 className="text-lg font-semibold text-gray-900">
Alertes système
</h2>

  <p className="text-sm text-gray-500 mt-1 mb-5">
    État actuel de la supervision
  </p>

  {liste.length === 0 ? (
    <div className="bg-green-50 border border-green-100 rounded-lg p-4">
      <p className="text-sm font-medium text-green-700">
        Aucun problème détecté.
      </p>
    </div>
  ) : (
    <div className="space-y-3">
      {liste.slice(0, 5).map((alerte, index) => (
        <div
          key={alerte?.id ?? index}
          className="flex items-start gap-3"
        >
          <div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />

          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900">
              {alerte?.nom || "Alerte détectée"}
            </p>

            <p className="text-xs text-gray-600 mt-1">
              {alerte?.description ||
                "Vérification nécessaire"}
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {alerte?.imprimante_nom || "Imprimante"}
              {alerte?.adresse_ip &&
                ` — ${alerte.adresse_ip}`}
            </p>
          </div>
        </div>
      ))}
    </div>
  )}
</div>

);
}