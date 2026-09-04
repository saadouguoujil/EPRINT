import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { fetchAlertes } from "./alertesApi";
import Card from "../../shared/components/Card";
import Badge from "../../shared/components/Badge";
import EmptyState from "../../shared/components/EmptyState";
import Skeleton from "../../shared/components/Skeleton";

export default function AlertsPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["alertes"],
    queryFn: fetchAlertes,
    refetchInterval: 15000,
  });

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Alertes</h1>
      <p className="text-sm text-gray-500 mb-6">Anomalies détectées sur votre parc d'imprimantes</p>

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      )}

      {isError && <p className="text-red-600 text-sm">Erreur de chargement</p>}

      {data && data.length === 0 && (
        <EmptyState icon={AlertTriangle} title="Aucune alerte" description="Tout fonctionne normalement." />
      )}

      {data && data.length > 0 && (
        <div className="space-y-3">
          {data.map((alerte) => (
            <Card
              key={alerte.id}
              onClick={() => navigate(`/alertes/${alerte.id}`)}
              className="cursor-pointer hover:shadow-md transition-shadow flex justify-between items-center"
            >
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{alerte.nom}</p>
                  <p className="text-sm text-gray-500">{alerte.imprimante_nom} — {alerte.adresse_ip}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs text-gray-400">
                  {new Date(alerte.created_at).toLocaleDateString("fr-FR")}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}