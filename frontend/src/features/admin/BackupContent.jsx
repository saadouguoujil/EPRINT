import { Layers, Printer } from "lucide-react";
import Card from "../../shared/components/Card";
import Badge from "../../shared/components/Badge";

function niveauVariant(valeur) {
  if (valeur < 15) return "danger";
  if (valeur < 40) return "warning";
  return "success";
}

export default function BackupContent({ donnees }) {
  const consommables = donnees?.consommables || [];
  const plateaux = donnees?.plateaux || [];

  if (consommables.length === 0 && plateaux.length === 0) {
    return <p className="text-sm text-gray-400 py-6 text-center">Aucune donnée dans cette sauvegarde.</p>;
  }

  return (
    <div className="space-y-6">
      {plateaux.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <Printer className="w-3.5 h-3.5" /> État plateau ({plateaux.length})
          </h3>
          <div className="space-y-2">
            {plateaux.map((p, i) => (
              <Card key={i} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-gray-800">{p.imprimante_nom}</p>
                  <p className="text-xs text-gray-400">{p.source === "SIMULATION" ? "Simulé" : "SNMP"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-gray-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        p.pourcentage_qte < 15 ? "bg-red-500" : p.pourcentage_qte < 40 ? "bg-amber-400" : "bg-green-500"
                      }`}
                      style={{ width: `${p.pourcentage_qte}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-10 text-right">{p.pourcentage_qte}%</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {consommables.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <Layers className="w-3.5 h-3.5" /> Consommables ({consommables.length})
          </h3>
          <Card className="p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Imprimante</th>
                  <th className="px-4 py-2.5 font-medium">Composant</th>
                  <th className="px-4 py-2.5 font-medium">Niveau</th>
                  <th className="px-4 py-2.5 font-medium">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {consommables.map((c, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2.5 text-gray-800">{c.imprimante_nom}</td>
                    <td className="px-4 py-2.5 text-gray-600">{c.composant}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={niveauVariant(c.vie_restante)}>{c.vie_restante}%</Badge>
                    </td>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">
                      {c.source === "SIMULATION" ? "Simulé" : "SNMP"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}