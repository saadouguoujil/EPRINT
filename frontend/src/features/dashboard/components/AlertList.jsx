import { AlertTriangle } from "lucide-react";

export default function AlertList({ alertes = [] }) {
const liste = Array.isArray(alertes) ? alertes : [];

if (liste.length === 0) {
return (
<div className="bg-white border border-gray-200 rounded-xl p-6">
<h2 className="text-lg font-semibold text-gray-900">
Liste des alertes
</h2>

    <p className="mt-4 text-sm text-gray-500">
      Aucune alerte actuellement.
    </p>
  </div>
);

}

return (
<div className="bg-white border border-gray-200 rounded-xl p-6">
<h2 className="text-lg font-semibold text-gray-900 mb-4">
Liste des alertes
</h2>

  <div className="space-y-3">
    {liste.slice(0, 5).map((alerte, index) => (
      <div
        key={alerte?.id ?? index}
        className="border border-gray-100 rounded-lg p-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium text-gray-900">
                {alerte?.nom || "Alerte"}
              </p>

              <span className="text-xs px-2 py-1 rounded-full bg-red-50 text-red-600 flex-shrink-0">
                {alerte?.statut || "ACTIVE"}
              </span>
            </div>

            <p className="text-sm text-gray-600 mt-1">
              {alerte?.description || "Vérification nécessaire"}
            </p>

            <p className="text-xs text-gray-500 mt-2">
              {alerte?.imprimante_nom || "Imprimante"}{" "}
              {alerte?.adresse_ip && `— ${alerte.adresse_ip}`}
            </p>
          </div>
        </div>
      </div>
    ))}
  </div>
</div>

);
}