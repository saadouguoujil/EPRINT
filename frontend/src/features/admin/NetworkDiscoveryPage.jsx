import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Radar, Plus, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import client from "../../shared/api/client";
import Card from "../../shared/components/Card";
import Button from "../../shared/components/Button";
import Badge from "../../shared/components/Badge";
import EmptyState from "../../shared/components/EmptyState";

export default function NetworkDiscoveryPage() {
  const [reseau, setReseau] = useState("172.16.70");
  const [debut, setDebut] = useState(1);
  const [fin, setFin] = useState(254);
  const queryClient = useQueryClient();

  const scanMutation = useMutation({
    mutationFn: async () => {
      const { data } = await client.post("/discovery/scan", { reseau, debut, fin });
      return data;
    },
    onError: () => toast.error("Échec du scan réseau"),
  });

  const addMutation = useMutation({
    mutationFn: async (printer) => {
      await client.post("/discovery/printers", {
        nom: printer.description.slice(0, 100),
        adresse_ip: printer.ip,
        modele: printer.description,
      });
    },
    onSuccess: () => {
      toast.success("Imprimante ajoutée");
      queryClient.invalidateQueries({ queryKey: ["config"] });
      scanMutation.mutate(); // relance le scan pour rafraîchir le statut "déjà enregistrée"
    },
    onError: (err) => toast.error(err.response?.data?.message || "Erreur"),
  });

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Découverte réseau</h1>
      <p className="text-sm text-gray-500 mb-6">
        Recherche d'imprimantes SNMP sur le réseau {reseau}.0/24
      </p>

      <Card className="mb-6">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Sous-réseau</label>
            <input
              value={reseau} onChange={(e) => setReseau(e.target.value)}
              placeholder="172.16.70"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="w-24">
            <label className="block text-xs font-medium text-gray-600 mb-1.5">De</label>
            <input
              type="number" value={debut} onChange={(e) => setDebut(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="w-24">
            <label className="block text-xs font-medium text-gray-600 mb-1.5">À</label>
            <input
              type="number" value={fin} onChange={(e) => setFin(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <Button
            onClick={() => scanMutation.mutate()}
            disabled={scanMutation.isPending}
            className="flex items-center gap-2"
          >
            <Radar className={`w-4 h-4 ${scanMutation.isPending ? "animate-pulse" : ""}`} />
            {scanMutation.isPending ? "Scan en cours..." : "Lancer le scan"}
          </Button>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Un scan de 254 adresses peut prendre 1 à 2 minutes. Commencez avec une plage réduite pour tester.
        </p>
      </Card>

      {scanMutation.isPending && (
        <p className="text-sm text-gray-500 text-center py-8">Recherche en cours sur le réseau...</p>
      )}

      {scanMutation.data && scanMutation.data.resultats.length === 0 && (
        <EmptyState icon={Radar} title="Aucun appareil SNMP trouvé" description="Vérifiez la plage d'adresses ou que SNMP est activé sur les appareils." />
      )}

      {scanMutation.data && scanMutation.data.resultats.length > 0 && (
        <div className="space-y-3">
          {scanMutation.data.resultats.map((r) => (
            <Card key={r.ip} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{r.description}</p>
                <p className="text-xs text-gray-400 font-mono">{r.ip}</p>
              </div>
              {r.dejaEnregistree ? (
                <Badge variant="success">
                  <CheckCircle2 className="w-3 h-3 inline mr-1" /> Enregistrée
                </Badge>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => addMutation.mutate(r)}
                  disabled={addMutation.isPending}
                  className="flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Ajouter
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}