import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { fetchAlerteById } from "./alertesApi";
import Card from "../../shared/components/Card";
import Skeleton from "../../shared/components/Skeleton";

export default function AlertDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["alerte", id],
    queryFn: () => fetchAlerteById(id),
  });

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <button
        onClick={() => navigate("/alertes")}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Retour aux alertes
      </button>

      {isLoading && <Skeleton className="h-40 w-full rounded-xl" />}
      {isError && <p className="text-red-600 text-sm">Alerte introuvable</p>}

      {data && (
        <Card>
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-semibold text-gray-900">{data.nom}</h1>
              <p className="text-sm text-gray-500 mb-4">{data.imprimante_nom} — {data.adresse_ip}</p>
              <p className="text-gray-700">{data.description}</p>
              {data.lien && (
                <a href={data.lien} className="text-primary-600 text-sm hover:underline mt-3 inline-block">
                  Plus de détails →
                </a>
              )}
              <p className="text-xs text-gray-400 mt-6">
                Détectée le {new Date(data.created_at).toLocaleString("fr-FR")}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}