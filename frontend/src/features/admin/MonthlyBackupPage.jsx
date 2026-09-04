import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Database, Clock, RefreshCw, Eye } from "lucide-react";
import toast from "react-hot-toast";
import {
  fetchBackups, createBackup, fetchBackupById,
  fetchHourlyBackups, triggerHourlyBackup, fetchHourlyBackupById,
} from "./adminApi";
import Card from "../../shared/components/Card";
import Button from "../../shared/components/Button";
import EmptyState from "../../shared/components/EmptyState";
import Skeleton from "../../shared/components/Skeleton";
import Drawer from "../../shared/components/Drawer";
import BackupContent from "./BackupContent";
import clsx from "clsx";

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

export default function MonthlyBackupPage() {
  const [tab, setTab] = useState("horaire");
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [viewing, setViewing] = useState(null); // { type: "horaire" | "mensuel", id, label }
  const queryClient = useQueryClient();

  const { data: backups, isLoading: loadingMensuel } = useQuery({
    queryKey: ["admin-backups"], queryFn: fetchBackups,
  });
  const monthlyMutation = useMutation({
    mutationFn: createBackup,
    onSuccess: (data) => {
      toast.success(`Backup ${data.mois} créé (${data.nbEntrees} entrées)`);
      queryClient.invalidateQueries({ queryKey: ["admin-backups"] });
    },
    onError: (err) => toast.error(err.response?.data?.message || "Erreur"),
  });

  const { data: hourly, isLoading: loadingHoraire } = useQuery({
    queryKey: ["admin-backups-horaires", selectedDate],
    queryFn: () => fetchHourlyBackups(selectedDate),
    refetchInterval: 60000,
  });
  const hourlyMutation = useMutation({
    mutationFn: triggerHourlyBackup,
    onSuccess: () => {
      toast.success("Sauvegarde horaire créée");
      queryClient.invalidateQueries({ queryKey: ["admin-backups-horaires"] });
    },
  });

  // Charge le détail de la sauvegarde sélectionnée pour affichage
  const { data: viewedBackup, isLoading: loadingDetail } = useQuery({
    queryKey: ["backup-detail", viewing?.type, viewing?.id],
    queryFn: () => (viewing.type === "horaire" ? fetchHourlyBackupById(viewing.id) : fetchBackupById(viewing.id)),
    enabled: !!viewing,
  });

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Sauvegardes</h1>
      <p className="text-sm text-gray-500 mb-6">Historique horaire et archives mensuelles des consommables</p>

      <div className="flex gap-2 mb-6 border-b border-gray-100">
        {[
          { key: "horaire", label: "Sauvegardes horaires", icon: Clock },
          { key: "mensuel", label: "Sauvegardes mensuelles", icon: ShieldCheck },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
              tab === t.key ? "border-primary-600 text-primary-700" : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "horaire" && (
        <>
          <div className="flex justify-between items-center mb-4">
            <input
              type="date" value={selectedDate} max={todayISO()}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            <Button onClick={() => hourlyMutation.mutate()} disabled={hourlyMutation.isPending} variant="secondary" className="flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5" /> Sauvegarder maintenant
            </Button>
          </div>

          {loadingHoraire && <Skeleton className="h-48 w-full rounded-xl" />}
          {hourly && hourly.length === 0 && (
            <EmptyState icon={Clock} title="Aucune sauvegarde horaire" description="Les sauvegardes automatiques se créent chaque heure." />
          )}
          {hourly && hourly.length > 0 && (
            <Card className="p-0 overflow-hidden">
              <div className="divide-y divide-gray-50">
                {hourly.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setViewing({ type: "horaire", id: b.id, label: new Date(b.date_heure).toLocaleString("fr-FR") })}
                    className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center">
                        <Clock className="w-3.5 h-3.5 text-primary-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-800">
                        {new Date(b.date_heure).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">{b.nb_entrees} entrées</span>
                      <Eye className="w-4 h-4 text-gray-300" />
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {tab === "mensuel" && (
        <>
          <Card className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-lg bg-primary-50 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Sauvegarde du mois en cours</p>
                <p className="text-sm text-gray-500">Créée automatiquement le 1er de chaque mois, ou manuellement ici</p>
              </div>
            </div>
            <Button onClick={() => monthlyMutation.mutate()} disabled={monthlyMutation.isPending}>
              {monthlyMutation.isPending ? "En cours..." : "Lancer"}
            </Button>
          </Card>

          {loadingMensuel && <Skeleton className="h-40 w-full rounded-xl" />}
          {backups && backups.length === 0 && <EmptyState icon={Database} title="Aucune sauvegarde mensuelle" />}
          {backups && backups.length > 0 && (
            <Card className="p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
                  <tr>
                    <th className="px-5 py-3 font-medium">Mois</th>
                    <th className="px-5 py-3 font-medium">Entrées</th>
                    <th className="px-5 py-3 font-medium">Créé par</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {backups.map((b) => (
                    <tr key={b.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setViewing({ type: "mensuel", id: b.id, label: b.mois })}>
                      <td className="px-5 py-3 font-medium">{b.mois}</td>
                      <td className="px-5 py-3 text-gray-500">{b.nb_entrees}</td>
                      <td className="px-5 py-3 text-gray-500">{b.admin_pseudo}</td>
                      <td className="px-5 py-3 text-gray-400">{new Date(b.created_at).toLocaleDateString("fr-FR")}</td>
                      <td className="px-5 py-3 text-right"><Eye className="w-4 h-4 text-gray-300 inline" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}

      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title="Contenu de la sauvegarde"
        subtitle={viewing?.label}
      >
        {loadingDetail && <Skeleton className="h-64 w-full rounded-xl" />}
        {viewedBackup && <BackupContent donnees={viewedBackup.donnees_json} />}
      </Drawer>
    </div>
  );
}