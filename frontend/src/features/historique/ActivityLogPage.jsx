import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { History, Clock } from "lucide-react";
import { fetchToday, fetchByDate } from "./historiqueApi";
import { useAuth } from "../../shared/hooks/useAuth";
import Card from "../../shared/components/Card";
import EmptyState from "../../shared/components/EmptyState";
import Skeleton from "../../shared/components/Skeleton";

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

export default function ActivityLogPage() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const isToday = selectedDate === todayISO();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["historique", selectedDate],
    queryFn: () => (isToday ? fetchToday() : fetchByDate(selectedDate)),
  });

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Historique des activités</h1>
          <p className="text-sm text-gray-500 mt-1">
            {user?.role === "ADMINISTRATEUR" ? "Toutes les activités de l'équipe" : "Vos actions récentes"}
          </p>
        </div>
        <input
          type="date"
          value={selectedDate}
          max={todayISO()}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
        />
      </div>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
        </div>
      )}
      {isError && <p className="text-red-600 text-sm">Erreur de chargement</p>}

      {data && data.length === 0 && (
        <EmptyState icon={History} title="Aucune activité" description="Rien à signaler pour cette date." />
      )}

      {data && data.length > 0 && (
        <Card className="p-0 overflow-hidden">
          <div className="divide-y divide-gray-50">
            {data.map((h) => (
              <div key={h.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800">{h.action}</p>
                  {user?.role === "ADMINISTRATEUR" && (
                    <p className="text-xs text-gray-400">{h.prenom} {h.nom} ({h.pseudo})</p>
                  )}
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">
                  {new Date(h.date_exacte).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}